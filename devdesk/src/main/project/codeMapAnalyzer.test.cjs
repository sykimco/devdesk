const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  module._compile(code, filename);
};

const { analyzeCodeMap } = require("./codeMapAnalyzer.ts");

function write(root, relative, contents) {
  const target = path.join(root, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, contents);
}

function hasEdge(snapshot, source, target) {
  return snapshot.edges.some(
    (edge) => edge.source === source && edge.target === target,
  );
}

test("resolves tsconfig path aliases, baseUrl, and leaves packages unlinked", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "devdesk-code-map-alias-"));
  try {
    write(
      root,
      "tsconfig.json",
      `{
        // 주석과 끝 쉼표가 있어도 읽어야 한다.
        "compilerOptions": {
          "baseUrl": ".",
          "paths": {
            "@/*": ["src/*"],
            "@shared": ["src/shared/index.ts"],
          },
        },
      }`,
    );
    write(
      root,
      "src/app.tsx",
      `import { format } from "@/utils/format";
       import shared from "@shared";
       import { helper } from "./helper";
       import React from "react";
       const lazy = await import("@/utils/format");`,
    );
    write(root, "src/utils/format.ts", "export const format = 1;");
    write(root, "src/shared/index.ts", "export default 1;");
    write(root, "src/helper.ts", "export const helper = 1;");
    write(root, "src/legacy.ts", `require("src/utils/format");`);

    const snapshot = await analyzeCodeMap(root);
    assert.ok(hasEdge(snapshot, "src/app.tsx", "src/utils/format.ts"), "@/* 별칭");
    assert.ok(hasEdge(snapshot, "src/app.tsx", "src/shared/index.ts"), "정확 일치 별칭");
    assert.ok(hasEdge(snapshot, "src/app.tsx", "src/helper.ts"), "기존 상대 경로");
    assert.ok(hasEdge(snapshot, "src/legacy.ts", "src/utils/format.ts"), "baseUrl 기준 해석");
    assert.equal(
      snapshot.edges.filter((edge) => edge.source === "src/app.tsx").length,
      3,
      "react 같은 패키지는 간선을 만들지 않는다",
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("reads a nested config through extends and references", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "devdesk-code-map-nested-"));
  try {
    write(
      root,
      "frontend/tsconfig.json",
      `{ "references": [{ "path": "./tsconfig.app.json" }] }`,
    );
    write(
      root,
      "frontend/tsconfig.app.json",
      `{ "extends": "./tsconfig.base.json" }`,
    );
    write(
      root,
      "frontend/tsconfig.base.json",
      `{ "compilerOptions": { "paths": { "~/*": ["src/*"] } } }`,
    );
    write(root, "frontend/src/page.tsx", `import { api } from "~/api/client";`);
    write(root, "frontend/src/api/client.ts", "export const api = 1;");
    // 같은 별칭을 쓰지만 서로 다른 폴더를 가리키는 두 번째 패키지
    write(
      root,
      "admin/tsconfig.json",
      `{ "compilerOptions": { "paths": { "~/*": ["app/*"] } } }`,
    );
    write(root, "admin/app/main.ts", `import { api } from "~/api/client";`);
    write(root, "admin/app/api/client.ts", "export const api = 2;");

    const snapshot = await analyzeCodeMap(root);
    assert.ok(
      hasEdge(snapshot, "frontend/src/page.tsx", "frontend/src/api/client.ts"),
      "references·extends 를 따라간 별칭",
    );
    assert.ok(
      hasEdge(snapshot, "admin/app/main.ts", "admin/app/api/client.ts"),
      "가까운 설정이 우선",
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("keeps working when there is no config at all", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "devdesk-code-map-plain-"));
  try {
    write(root, "src/a.ts", `import { b } from "./b";\nimport x from "lodash";`);
    write(root, "src/b.ts", "export const b = 1;");
    const snapshot = await analyzeCodeMap(root);
    assert.equal(snapshot.edges.length, 1);
    assert.ok(hasEdge(snapshot, "src/a.ts", "src/b.ts"));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

function relationOf(snapshot, source, target) {
  return snapshot.edges.find(
    (edge) => edge.source === source && edge.target === target,
  )?.relation;
}

test("separates type-only imports from value imports", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "devdesk-code-map-type-"));
  try {
    write(
      root,
      "src/app.ts",
      `import type { A } from "./a";
       import { type B } from "./b";
       import { type C, makeC } from "./c";
       import type { D } from "./d";
       import { useD } from "./d";
       export type { E } from "./e";
       // import { gone } from "./gone";
       const url = 'https://example.com'; import { f } from "./f";`,
    );
    for (const name of ["a", "b", "c", "d", "e", "gone", "f"])
      write(root, `src/${name}.ts`, "export const x = 1;");

    const snapshot = await analyzeCodeMap(root);
    assert.equal(relationOf(snapshot, "src/app.ts", "src/a.ts"), "type", "import type");
    assert.equal(relationOf(snapshot, "src/app.ts", "src/b.ts"), "type", "중괄호 안이 전부 type");
    assert.equal(relationOf(snapshot, "src/app.ts", "src/c.ts"), "import", "type 과 값이 섞이면 값");
    assert.equal(relationOf(snapshot, "src/app.ts", "src/d.ts"), "import", "같은 파일을 값으로도 쓰면 값이 이긴다");
    assert.equal(relationOf(snapshot, "src/app.ts", "src/e.ts"), "type", "export type");
    assert.equal(relationOf(snapshot, "src/app.ts", "src/gone.ts"), undefined, "주석 처리된 import 는 선이 아니다");
    assert.equal(relationOf(snapshot, "src/app.ts", "src/f.ts"), "import", "작은따옴표 문자열 안의 // 는 주석이 아니다");
    assert.equal(
      snapshot.edges.filter((edge) => edge.source === "src/app.ts").length,
      6,
      "두 파일 사이 선은 하나만",
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("reads Java imports, injected fields, and inheritance", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "devdesk-code-map-java-"));
  const base = "src/main/java/com/shop";
  try {
    write(
      root,
      `${base}/order/service/OrderService.java`,
      `package com.shop.order.service;

       import com.shop.order.repository.OrderRepository;
       import com.shop.order.dto.OrderResponse;
       import com.shop.payment.*;
       import static com.shop.order.util.Money.ZERO;
       import org.springframework.stereotype.Service;

       @Service
       public class OrderService implements OrderUseCase {
           private final OrderRepository orders;
           private final PaymentClient payments;
           private final OrderValidator validator;
           private static final Logger LOG = null;
           // private final OrderMailer mailer;

           public OrderService(OrderRepository orders, PaymentClient payments, OrderValidator validator) {
               this.orders = orders;
               this.payments = payments;
               this.validator = validator;
           }

           public OrderResponse find(long id) { return null; }
       }`,
    );
    write(root, `${base}/order/service/OrderUseCase.java`, "package com.shop.order.service;\npublic interface OrderUseCase {}");
    write(root, `${base}/order/service/OrderValidator.java`, "package com.shop.order.service;\npublic class OrderValidator {}");
    write(root, `${base}/order/service/OrderMailer.java`, "package com.shop.order.service;\npublic class OrderMailer {}");
    write(
      root,
      `${base}/order/repository/OrderRepository.java`,
      `package com.shop.order.repository;
       import com.shop.order.entity.Order;
       import org.springframework.data.jpa.repository.JpaRepository;
       public interface OrderRepository extends JpaRepository<Order, Long> {}`,
    );
    write(root, `${base}/order/entity/Order.java`, "package com.shop.order.entity;\npublic class Order {}");
    write(root, `${base}/order/dto/OrderResponse.java`, "package com.shop.order.dto;\npublic record OrderResponse(long id) {}");
    write(root, `${base}/payment/PaymentClient.java`, "package com.shop.payment;\npublic class PaymentClient {}");
    write(root, `${base}/order/util/Money.java`, "package com.shop.order.util;\npublic class Money {}");

    const snapshot = await analyzeCodeMap(root);
    const service = `${base}/order/service/OrderService.java`;
    assert.equal(relationOf(snapshot, service, `${base}/order/repository/OrderRepository.java`), "field", "import 한 타입을 필드로 주입");
    assert.equal(relationOf(snapshot, service, `${base}/payment/PaymentClient.java`), "field", "와일드카드 import 로 찾은 필드");
    assert.equal(relationOf(snapshot, service, `${base}/order/service/OrderValidator.java`), "field", "같은 패키지는 import 없이도 필드로 찾는다");
    assert.equal(relationOf(snapshot, service, `${base}/order/service/OrderUseCase.java`), "implements");
    assert.equal(relationOf(snapshot, service, `${base}/order/dto/OrderResponse.java`), "import", "필드가 아니면 import");
    assert.equal(relationOf(snapshot, service, `${base}/order/service/OrderMailer.java`), undefined, "주석 처리된 필드는 선이 아니다");
    assert.equal(relationOf(snapshot, service, `${base}/order/util/Money.java`), undefined, "static import 는 클래스 협력으로 보지 않는다");

    const repository = `${base}/order/repository/OrderRepository.java`;
    assert.equal(relationOf(snapshot, repository, `${base}/order/entity/Order.java`), "import", "제네릭 인자는 상속이 아니다");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("reads Java constructor parameters and same-package uses that are not fields", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "devdesk-code-map-java-use-"));
  const base = "src/main/java/com/shop/trade";
  try {
    write(
      root,
      `${base}/RaceWindow.java`,
      `package com.shop.trade;
       public class RaceWindow {
           private final long delayMs;
           public RaceWindow(@Value("x") final TradeProperties properties) {
               this.delayMs = properties.raceWindowMs();
           }
       }`,
    );
    write(root, `${base}/TradeProperties.java`, "package com.shop.trade;\npublic record TradeProperties(long raceWindowMs) {}");
    write(
      root,
      `${base}/NoticePublisher.java`,
      `package com.shop.trade;
       @Component
       public class NoticePublisher {
           @TransactionalEventListener
           public void publish(NoticeService.NoticeChanged event) {
               String label = "TradeLedger";
           }
       }`,
    );
    write(
      root,
      `${base}/NoticeService.java`,
      "package com.shop.trade;\npublic class NoticeService { public record NoticeChanged(long id) {} }",
    );
    write(root, `${base}/TradeLedger.java`, "package com.shop.trade;\npublic class TradeLedger {}");

    const snapshot = await analyzeCodeMap(root);
    assert.equal(
      relationOf(snapshot, `${base}/RaceWindow.java`, `${base}/TradeProperties.java`),
      "constructor",
      "필드로 두지 않아도 생성자로 받으면 협력",
    );
    assert.equal(
      relationOf(snapshot, `${base}/NoticePublisher.java`, `${base}/NoticeService.java`),
      "import",
      "중첩 타입은 바깥 클래스로 잇는다",
    );
    assert.equal(
      relationOf(snapshot, `${base}/NoticePublisher.java`, `${base}/TradeLedger.java`),
      undefined,
      "문자열 안의 이름은 선이 아니다",
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("marks files that run without being imported", () => {
  const { detectEntryReason } = require("./codeMapAnalyzer.ts");
  const cases = [
    ["src/main.tsx", "", "앱 진입점"],
    ["src/main/index.ts", "", "앱 진입점"],
    ["src/renderer/pages/plan/index.ts", "", undefined],
    ["src/utils/format.test.ts", "", "테스트"],
    ["vite.main.config.ts", "", "설정 파일"],
    ["forge.config.ts", "", "설정 파일"],
    ["src/vite-env.d.ts", "", "타입 선언"],
    ["backend/src/test/java/a/AppTests.java", "class AppTests {}", "테스트"],
    ["backend/src/main/java/a/App.java", "@SpringBootApplication\npublic class App {}", "Spring 이 직접 부르는 클래스"],
    ["backend/src/main/java/a/Listener.java", "@Component class L { @TransactionalEventListener void on(E e) {} }", "Spring 이 직접 부르는 클래스"],
    ["backend/src/main/java/a/Tool.java", "class Tool { public static void main(String[] args) {} }", "앱 진입점"],
    ["backend/src/main/java/a/Helper.java", "// @Configuration\nclass Helper {}", undefined],
    ["backend/src/main/java/a/OrderService.java", "@Service\nclass OrderService {}", undefined],
  ];
  for (const [file, source, expected] of cases)
    assert.equal(detectEntryReason(file, source), expected, file);
});

test("treats files named by config or index.html, and framework interface beans, as entries", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "devdesk-code-map-entry-"));
  try {
    write(root, "forge.config.ts", `export default { build: [{ entry: 'src/main.ts' }, { entry: "src/preload.ts" }] };`);
    write(root, "index.html", `<script type="module" src="/src/renderer/app/main.tsx"></script>`);
    write(root, "web/index.html", `<script type="module" src="./src/boot.ts"></script>`);
    write(root, "src/main.ts", "");
    write(root, "src/preload.ts", "");
    write(root, "src/renderer/app/main.tsx", "");
    write(root, "web/src/boot.ts", "");
    write(root, "src/renderer/pages/Unused.tsx", "");
    write(
      root,
      "backend/src/main/java/a/auth/DbUserDetails.java",
      "package a.auth;\n@Service\npublic class DbUserDetails implements UserDetailsService {}",
    );
    write(
      root,
      "backend/src/main/java/a/auth/Plain.java",
      "package a.auth;\npublic class Plain implements Runnable {}",
    );

    const snapshot = await analyzeCodeMap(root);
    const reason = (id) => snapshot.nodes.find((node) => node.id === id)?.entryReason;
    assert.ok(reason("src/preload.ts"), "forge.config 의 entry");
    assert.ok(reason("src/renderer/app/main.tsx"), "index.html 의 script src");
    assert.ok(reason("web/src/boot.ts"), "하위 폴더 index.html 의 상대 경로");
    assert.equal(reason("src/renderer/pages/Unused.tsx"), undefined);
    assert.equal(reason("backend/src/main/java/a/auth/DbUserDetails.java"), "프레임워크 인터페이스 구현");
    assert.equal(reason("backend/src/main/java/a/auth/Plain.java"), undefined, "빈이 아니면 진입점이 아니다");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("묶음으로 동시에 읽어도 빠지는 파일이 없고 너무 큰 파일만 건너뛴다", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "devdesk-code-map-batch-"));
  try {
    for (let i = 0; i < 70; i += 1)
      write(root, `src/mod${i % 3}/file${i}.ts`, i ? `import "../mod${(i - 1) % 3}/file${i - 1}";` : "");
    write(root, "src/huge.ts", "x".repeat(256 * 1024 + 1));
    const snapshot = await analyzeCodeMap(root);
    assert.equal(snapshot.nodes.length, 70);
    assert.equal(snapshot.edges.length, 69);
    assert.equal(snapshot.partial, true, "건너뛴 파일이 있으면 알린다");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
