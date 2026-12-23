import { readdir, readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import type {
  CodeMapSnapshot,
  AnalyzedCodeNode,
} from "../../renderer/shared/types/codeMap";
import type { CodeEdge, EdgeRelation, NodeType } from "../../renderer/shared/types/models";
import { parsePythonImports, resolvePythonImport } from "./pythonImports";

const extensions = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".java",
  ".kt",
  ".py",
  ".go",
  ".rs",
  ".cs",
]);
const ignored = new Set([
  "node_modules",
  ".git",
  ".vite",
  ".next",
  "dist",
  "build",
  "target",
  "coverage",
  "out",
  ".gradle",
  ".venv",
]);
const maxFiles = 1500;
/** 동시에 읽는 파일 수. 한꺼번에 다 열면 열 수 있는 파일 수 제한에 걸릴 수 있다. */
const readBatchSize = 32;
const moduleExtensions = [".ts", ".tsx", ".js", ".jsx"];
const indexSuffixes = ["/index.ts", "/index.tsx", "/index.js", "/index.jsx"];
const configNames = ["tsconfig.json", "jsconfig.json"];
const maxConfigs = 12;

/** tsconfig/jsconfig 한 벌에서 읽은 경로 별칭. 모든 경로는 프로젝트 루트 기준 posix 문자열. */
interface AliasConfig {
  /** 설정 파일이 있는 폴더. 루트면 "" */
  dir: string;
  /** baseUrl 을 적용한 기준 폴더 */
  baseDir: string;
  /** baseUrl 이 지정돼 비상대 경로를 기준 폴더에서 찾을 수 있는지 */
  hasBaseUrl: boolean;
  patterns: { pattern: string; targets: string[] }[];
}

function classify(filePath: string): NodeType {
  const name = path.basename(filePath).toLowerCase();
  if (name.includes("controller")) return "controller";
  if (name.includes("repository")) return "repository";
  if (name.includes("service")) return "service";
  if (
    name.includes("component") ||
    filePath.endsWith(".tsx") ||
    filePath.endsWith(".jsx")
  )
    return "component";
  if (name.includes("interface")) return "interface";
  if (name.includes("model") || name.includes("entity")) return "entity";
  return "class";
}

/** tsconfig 은 주석과 끝 쉼표를 허용하므로 JSON.parse 전에 걷어낸다. */
function parseJsonc(text: string): Record<string, unknown> {
  const withoutComments = text.replace(
    /"(?:\\.|[^"\\])*"|(\/\/[^\n\r]*|\/\*[\s\S]*?\*\/)/g,
    (matched, comment) => (comment ? "" : matched),
  );
  return JSON.parse(withoutComments.replace(/,(\s*[}\]])/g, "$1"));
}

function toRootRelative(value: string): string {
  const normalized = path.posix.normalize(value.replace(/\\/g, "/"));
  return normalized === "." || normalized === "./" ? "" : normalized.replace(/\/$/, "");
}

/**
 * 설정 파일 하나를 읽고 extends·references 를 따라가며 별칭을 모은다.
 * 가까운 설정이 앞에 오도록 자신을 먼저 넣는다.
 */
async function collectAliasConfigs(
  rootPath: string,
  configRelative: string,
  seen: Set<string>,
  collected: AliasConfig[],
  depth = 0,
): Promise<void> {
  if (depth > 4 || collected.length >= maxConfigs || seen.has(configRelative))
    return;
  seen.add(configRelative);
  let parsed: Record<string, unknown>;
  try {
    parsed = parseJsonc(
      await readFile(path.join(rootPath, configRelative), "utf8"),
    );
  } catch {
    return;
  }
  const dir = toRootRelative(path.posix.dirname(configRelative));
  const options = (parsed.compilerOptions ?? {}) as Record<string, unknown>;
  const baseUrl = typeof options.baseUrl === "string" ? options.baseUrl : null;
  const rawPaths = (options.paths ?? {}) as Record<string, unknown>;
  const patterns = Object.entries(rawPaths)
    .filter(([, targets]) => Array.isArray(targets))
    .map(([pattern, targets]) => ({
      pattern,
      targets: (targets as unknown[]).filter(
        (target): target is string => typeof target === "string",
      ),
    }))
    .filter((entry) => entry.targets.length > 0)
    // 긴 패턴이 먼저 맞도록 정렬한다. TypeScript 도 가장 긴 접두사를 고른다.
    .sort((a, b) => b.pattern.length - a.pattern.length);
  if (baseUrl || patterns.length) {
    collected.push({
      dir,
      baseDir: toRootRelative(path.posix.join(dir, baseUrl ?? ".")),
      hasBaseUrl: Boolean(baseUrl),
      patterns,
    });
  }

  const next: string[] = [];
  const extended = parsed.extends;
  if (typeof extended === "string" && extended.startsWith("."))
    next.push(extended.endsWith(".json") ? extended : `${extended}.json`);
  if (Array.isArray(parsed.references))
    for (const reference of parsed.references) {
      const target = (reference as Record<string, unknown>)?.path;
      if (typeof target === "string")
        next.push(target.endsWith(".json") ? target : `${target}/tsconfig.json`);
    }
  for (const entry of next)
    await collectAliasConfigs(
      rootPath,
      toRootRelative(path.posix.join(dir, entry)),
      seen,
      collected,
      depth + 1,
    );
}

/** 루트와 한 단계 아래 폴더의 설정을 읽는다. 모노레포에서 frontend/tsconfig.json 을 놓치지 않기 위함. */
async function loadAliasConfigs(rootPath: string): Promise<AliasConfig[]> {
  const collected: AliasConfig[] = [];
  const seen = new Set<string>();
  const candidates = [...configNames];
  try {
    for (const entry of await readdir(rootPath, { withFileTypes: true }))
      if (entry.isDirectory() && !ignored.has(entry.name.toLowerCase()))
        for (const name of configNames)
          candidates.push(`${entry.name}/${name}`);
  } catch {
    // 루트를 못 읽으면 별칭 없이 진행한다.
  }
  for (const candidate of candidates)
    await collectAliasConfigs(rootPath, candidate, seen, collected);
  return collected;
}

function substitute(
  specifier: string,
  pattern: string,
  target: string,
): string | null {
  const star = pattern.indexOf("*");
  if (star < 0) return specifier === pattern ? target : null;
  const prefix = pattern.slice(0, star);
  const suffix = pattern.slice(star + 1);
  if (
    specifier.length < prefix.length + suffix.length ||
    !specifier.startsWith(prefix) ||
    !specifier.endsWith(suffix)
  )
    return null;
  const captured = specifier.slice(
    prefix.length,
    specifier.length - suffix.length,
  );
  return target.includes("*") ? target.replace("*", captured) : target;
}

/** 비상대 import 를 별칭·baseUrl 로 풀어 후보 경로를 만든다. 가까운 설정부터 시도한다. */
function aliasCandidates(
  specifier: string,
  fromDir: string,
  configs: AliasConfig[],
): string[] {
  const ordered = [...configs].sort((a, b) => {
    const score = (config: AliasConfig) =>
      config.dir === "" || `${fromDir}/`.startsWith(`${config.dir}/`)
        ? config.dir.length + 1
        : 0;
    return score(b) - score(a);
  });
  const candidates: string[] = [];
  for (const config of ordered) {
    let matched = false;
    for (const { pattern, targets } of config.patterns)
      for (const target of targets) {
        const replaced = substitute(specifier, pattern, target);
        if (replaced === null) continue;
        matched = true;
        candidates.push(
          path.posix.normalize(path.posix.join(config.baseDir, replaced)),
        );
      }
    if (!matched && config.hasBaseUrl)
      candidates.push(
        path.posix.normalize(path.posix.join(config.baseDir, specifier)),
      );
  }
  return candidates;
}

function resolveFile(base: string, filePaths: Set<string>): string | undefined {
  return [
    base,
    ...moduleExtensions.map((extension) => base + extension),
    ...indexSuffixes.map((suffix) => base + suffix),
  ].find((candidate) => filePaths.has(candidate));
}

const springBean = /@(Component|Service|Repository)\b/;

const springEntryAnnotation =
  /@(SpringBootApplication|Configuration|AutoConfiguration|RestController|Controller|ControllerAdvice|RestControllerAdvice|ConfigurationProperties|EventListener|TransactionalEventListener|Scheduled|KafkaListener|RabbitListener|MessageMapping|SqsListener)\b/;

/**
 * import 로 이어지지 않아도 실행되는 파일을 가린다.
 * "아무도 안 쓰는 파일" 검사가 이 파일들을 죽은 코드로 잘못 잡지 않게 한다.
 */
export function detectEntryReason(relativePath: string, source: string): string | undefined {
  const lower = relativePath.toLowerCase();
  const name = path.posix.basename(lower);
  const segments = lower.split("/");
  if (
    /\.(test|spec)\.[cm]?[jt]sx?$/.test(name) ||
    segments.includes("__tests__") ||
    /(^|\/)src\/test\//.test(lower) ||
    (name.endsWith(".java") && /@Test\b/.test(source))
  )
    return "테스트";
  if (name.endsWith(".d.ts")) return "타입 선언";
  if (/(^|[.-])config\.[cm]?[jt]s$/.test(name)) return "설정 파일";
  if (name.endsWith(".java")) {
    const code = stripComments(source);
    if (springEntryAnnotation.test(code)) return "Spring 이 직접 부르는 클래스";
    if (/public\s+static\s+void\s+main\s*\(/.test(code)) return "앱 진입점";
    return undefined;
  }
  if (name.endsWith(".py")) {
    if (/^test_|_test\.py$|^conftest\.py$/.test(name)) return "테스트";
    return /^if[ \t]+__name__[ \t]*==/m.test(source) ? "직접 실행하는 파일" : undefined;
  }
  // src/main.tsx, src/index.ts, src/main/index.ts 처럼 얕은 위치의 main, index 는 앱이 시작하는 파일이다.
  if (/^(main|index)\.[cm]?[jt]sx?$/.test(name) && segments.length <= 3) return "앱 진입점";
  return undefined;
}

/**
 * forge.config.ts 의 entry: 'src/main.ts' 나 index.html 의 <script src="/src/main.tsx"> 처럼
 * 설정과 HTML 이 문자열로 지정한 시작 파일을 찾는다.
 */
async function markConfiguredEntries(
  folderPath: string,
  nodes: AnalyzedCodeNode[],
  contents: Map<string, string>,
  filePaths: Set<string>,
): Promise<void> {
  const sources: { dir: string; text: string }[] = [];
  for (const node of nodes)
    if (node.entryReason === "설정 파일")
      sources.push({ dir: path.posix.dirname(node.path), text: contents.get(node.path) ?? "" });
  const htmlDirs = [""];
  try {
    for (const entry of await readdir(folderPath, { withFileTypes: true }))
      if (entry.isDirectory() && !ignored.has(entry.name.toLowerCase())) htmlDirs.push(entry.name);
  } catch {
    // 루트를 못 읽으면 HTML 은 건너뛴다.
  }
  for (const dir of htmlDirs) {
    try {
      const text = await readFile(path.join(folderPath, dir, "index.html"), "utf8");
      sources.push({ dir, text });
    } catch {
      // index.html 이 없는 폴더가 대부분이다.
    }
  }

  const byPath = new Map(nodes.map((node) => [node.path, node]));
  for (const { dir, text } of sources)
    for (const match of text.matchAll(/["'`]([^"'`\s]+\.[cm]?[jt]sx?)["'`]/g)) {
      const raw = match[1].replace(/^\.\//, "");
      const candidates = raw.startsWith("/")
        ? [raw.slice(1), path.posix.join(dir, raw.slice(1))]
        : [path.posix.normalize(path.posix.join(dir, raw)), path.posix.normalize(raw)];
      const found = candidates.find((candidate) => filePaths.has(candidate));
      const node = found ? byPath.get(found) : undefined;
      if (node && !node.entryReason) node.entryReason = "설정에서 시작 파일로 지정";
    }
}

/** 같은 두 파일 사이에 선이 여러 종류면 더 강한 관계 하나만 남긴다. */
const relationRank: Record<EdgeRelation, number> = {
  extends: 6,
  implements: 5,
  field: 4,
  constructor: 3,
  import: 2,
  type: 1,
};

class EdgeCollector {
  private readonly edges = new Map<string, CodeEdge>();

  add(source: string, target: string, relation: EdgeRelation): void {
    if (source === target) return;
    const key = `${source}\0${target}`;
    const existing = this.edges.get(key);
    if (!existing || relationRank[relation] > relationRank[existing.relation])
      this.edges.set(key, { source, target, relation });
  }

  list(): CodeEdge[] {
    return [...this.edges.values()];
  }
}

/** 문자열 안의 // 는 남기고 주석만 걷어낸다. */
function stripComments(source: string): string {
  return source.replace(
    /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|(\/\/[^\n\r]*|\/\*[\s\S]*?\*\/)/g,
    (matched, comment) => (comment ? "" : matched),
  );
}

/** import type, export type, 또는 중괄호 안 이름이 전부 type 이면 타입 전용이다. */
function isTypeOnlyClause(typeKeyword: string | undefined, clause: string | undefined): boolean {
  if (typeKeyword) return true;
  const braced = clause?.trim().match(/^\{([\s\S]*)\}$/);
  if (!braced) return false;
  const names = braced[1].split(",").map((name) => name.trim()).filter(Boolean);
  return names.length > 0 && names.every((name) => name.startsWith("type "));
}

function collectScriptEdges(
  nodes: AnalyzedCodeNode[],
  contents: Map<string, string>,
  filePaths: Set<string>,
  aliasConfigs: AliasConfig[],
  edges: EdgeCollector,
): void {
  for (const node of nodes) {
    if (!/\.[jt]sx?$/.test(node.path)) continue;
    const source = stripComments(contents.get(node.path) ?? "");
    const imports = source.matchAll(
      /(?:import|export)\s+(type\s+)?(?:([^'";]*?)\s+from\s+)?['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)|import\(\s*['"]([^'"]+)['"]\s*\)/g,
    );
    const fromDir = path.posix.dirname(node.path);
    for (const match of imports) {
      const specifier = match[3] ?? match[4] ?? match[5];
      const bases = specifier.startsWith(".")
        ? [path.posix.normalize(path.posix.join(fromDir, specifier))]
        : aliasCandidates(specifier, fromDir, aliasConfigs);
      let target: string | undefined;
      for (const base of bases) {
        target = resolveFile(base, filePaths);
        if (target) break;
      }
      if (!target) continue;
      const typeOnly = match[3] !== undefined && isTypeOnlyClause(match[1], match[2]);
      edges.add(node.id, target, typeOnly ? "type" : "import");
    }
  }
}

function collectPythonEdges(
  nodes: AnalyzedCodeNode[],
  contents: Map<string, string>,
  filePaths: Set<string>,
  edges: EdgeCollector,
): void {
  for (const node of nodes) {
    if (!node.path.endsWith(".py")) continue;
    const { imports, dynamicCount } = parsePythonImports(contents.get(node.path) ?? "");
    if (dynamicCount > 0) node.dynamicImportCount = dynamicCount;
    for (const item of imports)
      for (const target of resolvePythonImport(item, node.path, filePaths))
        edges.add(node.id, target, item.typeOnly ? "type" : "import");
  }
}

/** List<Foo>, Foo[], a.b.Foo 같은 표기에서 클래스 이름들만 뽑는다. */
function typeNames(text: string): string[] {
  return [...text.matchAll(/[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*/g)]
    .map((match) => match[0])
    .filter((name) => /^[A-Z]/.test(name.split(".").pop() ?? ""));
}

/** 꺾쇠 바깥 이름과 꺾쇠 안 이름을 나눈다. JpaRepository<Company, Long> → 바깥 JpaRepository, 안 Company, Long */
function splitGenerics(text: string): { outer: string; inner: string } {
  let outer = "";
  let inner = "";
  let depth = 0;
  for (const char of text) {
    if (char === "<" || char === ">") {
      depth = char === "<" ? depth + 1 : Math.max(0, depth - 1);
      inner += " ";
    } else if (depth === 0) outer += char;
    else inner += char;
  }
  return { outer, inner };
}

/** extends 와 implements 뒤의 목록을 꺾쇠 안까지 포함해 끝까지 읽는다. */
function splitHeritage(header: string): { extendsPart: string; implementsPart: string } {
  const implementsAt = header.search(/\bimplements\b/);
  const extendsAt = header.search(/\bextends\b/);
  const cut = (from: number, to: number) => (from < 0 ? "" : header.slice(from, to < 0 || to < from ? undefined : to));
  return {
    extendsPart: cut(extendsAt, implementsAt).replace(/^extends/, ""),
    implementsPart: cut(implementsAt, -1).replace(/^implements/, ""),
  };
}

/**
 * Java 는 import 에 더해 필드와 상속으로 협력이 드러난다.
 * Spring 처럼 private final 필드에 인터페이스 타입을 꽂는 구조를 생성자 없이도 읽도록 필드를 본다.
 * (Lombok @RequiredArgsConstructor 를 쓰면 생성자가 소스에 없다.)
 */
function collectJavaEdges(
  nodes: AnalyzedCodeNode[],
  contents: Map<string, string>,
  edges: EdgeCollector,
): void {
  const javaNodes = nodes.filter((node) => node.path.endsWith(".java"));
  const packages = new Map<string, string>();
  const byQualifiedName = new Map<string, string>();
  for (const node of javaNodes) {
    const source = stripComments(contents.get(node.path) ?? "");
    const packageName = source.match(/^\s*package\s+([\w.]+)\s*;/m)?.[1] ?? "";
    const className = node.name.replace(/\.java$/, "");
    packages.set(node.id, packageName);
    byQualifiedName.set(packageName ? `${packageName}.${className}` : className, node.id);
  }

  for (const node of javaNodes) {
    const source = stripComments(contents.get(node.path) ?? "");
    const packageName = packages.get(node.id) ?? "";
    const explicit = new Map<string, string>();
    const wildcards: string[] = [];
    for (const match of source.matchAll(/^\s*import\s+(static\s+)?([\w.]+?)(\.\*)?\s*;/gm)) {
      if (match[1]) continue;
      if (match[3]) {
        wildcards.push(match[2]);
        continue;
      }
      const target = byQualifiedName.get(match[2]);
      if (!target) continue;
      explicit.set(match[2].slice(match[2].lastIndexOf(".") + 1), target);
      edges.add(node.id, target, "import");
    }

    const resolveSimple = (name: string): string | undefined =>
      explicit.get(name) ??
      byQualifiedName.get(packageName ? `${packageName}.${name}` : name) ??
      wildcards.map((prefix) => byQualifiedName.get(`${prefix}.${name}`)).find(Boolean);
    const resolve = (name: string): string | undefined => {
      // NoticeService.NoticeChanged 같은 중첩 타입은 바깥 클래스 파일로 잇는다.
      if (name.includes("."))
        return byQualifiedName.get(name) ?? resolveSimple(name.slice(0, name.indexOf(".")));
      return (
        resolveSimple(name)
      );
    };

    for (const header of source.matchAll(
      /\b(?:class|interface|enum|record)\s+[A-Z][\w$]*\s*(?:<[^{]*?>)?\s*(?:\([^)]*\))?([^{;]*)\{/g,
    )) {
      const { extendsPart, implementsPart } = splitHeritage(header[1]);
      for (const [part, relation] of [
        [extendsPart, "extends"],
        [implementsPart, "implements"],
      ] as const) {
        const { outer, inner } = splitGenerics(part);
        for (const name of typeNames(outer)) {
          const target = resolve(name);
          if (target) edges.add(node.id, target, relation);
          // UserDetailsService 처럼 프로젝트 밖 인터페이스를 구현한 빈은 프레임워크가 타입으로 찾아 쓴다.
          else if (relation === "implements" && !node.entryReason && springBean.test(source))
            node.entryReason = "프레임워크 인터페이스 구현";
        }
        // 제네릭 인자는 상속이 아니라 다루는 대상이다. Repository → Entity 같은 관계.
        for (const name of typeNames(inner)) {
          const target = resolve(name);
          if (target) edges.add(node.id, target, "import");
        }
      }
    }

    for (const field of source.matchAll(
      /^\s*(?:@[\w.]+(?:\([^)]*\))?\s+)*(?:private|protected|public)\s+(?!static\b)(?:final\s+)?([\w.]+(?:\s*<[^;=(){}]*>)?(?:\[\])*)\s+[a-z_$][\w$]*\s*(?:=[^;]*)?;/gm,
    )) {
      for (const name of typeNames(field[1])) {
        const target = resolve(name);
        if (target) edges.add(node.id, target, "field");
      }
    }

    // 받은 값을 필드로 두지 않고 바로 쓰는 생성자 주입. (RaceWindow(TradeConcurrencyProperties properties) 처럼)
    const className = node.name.replace(/\.java$/, "");
    for (const constructor of source.matchAll(
      new RegExp(`(?:public|protected|private)?\\s*\\b${className.replace(/\$/g, "\\$")}\\s*\\(((?:[^()]|\\([^()]*\\))*)\\)\\s*(?:throws[^{]*)?\\{`, "g"),
    )) {
      const parameters = constructor[1].replace(/@[\w.]+(?:\([^)]*\))?/g, "");
      for (const parameter of parameters.split(",")) {
        const type = parameter.trim().replace(/^final\s+/, "").split(/\s+/)[0] ?? "";
        for (const name of typeNames(type)) {
          const target = resolve(name);
          if (target) edges.add(node.id, target, "constructor");
        }
      }
    }

    // 같은 패키지 타입은 import 없이 쓴다. 메서드 파라미터, 지역 변수, Foo.class 같은 나머지 사용을 잡는다.
    const body = source
      .replace(/^\s*(?:package|import)\s[^;]*;/gm, "")
      .replace(/"(?:\\.|[^"\\\n])*"/g, '""');
    for (const name of new Set(typeNames(body))) {
      const target = resolve(name);
      if (target) edges.add(node.id, target, "import");
    }
  }
}

/** 파일 하나를 읽어 노드로 만든다. 너무 크거나 읽을 수 없으면 null */
async function readSourceFile(
  folderPath: string,
  fullPath: string,
): Promise<{ node: AnalyzedCodeNode; source: string } | null> {
  try {
    const fileStat = await stat(fullPath);
    if (fileStat.size > 256 * 1024) return null;
    const source = await readFile(fullPath, "utf8");
    const relative = path.relative(folderPath, fullPath).replace(/\\/g, "/");
    return {
      source,
      node: {
        id: relative,
        name: path.basename(fullPath),
        path: relative,
        type: classify(relative),
        x: 0,
        y: 0,
        lineCount: source.split(/\r?\n/).length,
        modifiedAt: fileStat.mtime.toISOString(),
        entryReason: detectEntryReason(relative, source),
      },
    };
  } catch {
    return null;
  }
}

export async function analyzeCodeMap(
  folderPath: string,
): Promise<CodeMapSnapshot> {
  if (!folderPath?.trim()) throw new Error("프로젝트 폴더 경로가 필요합니다.");
  if (!(await stat(folderPath)).isDirectory())
    throw new Error("프로젝트 폴더를 찾을 수 없습니다.");
  const nodes: AnalyzedCodeNode[] = [];
  const contents = new Map<string, string>();
  const pending = [{ dir: folderPath, depth: 0 }];
  let partial = false;
  let batch: string[] = [];

  /** 모아 둔 파일을 동시에 읽는다. 결과는 찾은 순서대로 담아 하나씩 읽을 때와 같게 한다. */
  const readBatch = async () => {
    const files = await Promise.all(batch.map((fullPath) => readSourceFile(folderPath, fullPath)));
    batch = [];
    for (const file of files) {
      if (nodes.length >= maxFiles) break;
      if (!file) {
        partial = true;
        continue;
      }
      nodes.push(file.node);
      contents.set(file.node.path, file.source);
      if (nodes.length >= maxFiles) partial = true;
    }
  };

  while (pending.length && nodes.length < maxFiles) {
    const current = pending.pop()!;
    let entries;
    try {
      entries = await readdir(current.dir, { withFileTypes: true });
    } catch {
      partial = true;
      continue;
    }
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      const fullPath = path.join(current.dir, entry.name);
      if (entry.isDirectory()) {
        if (!ignored.has(entry.name.toLowerCase())) {
          if (current.depth < 8)
            pending.push({ dir: fullPath, depth: current.depth + 1 });
          else partial = true;
        }
        continue;
      }
      if (
        !entry.isFile() ||
        !extensions.has(path.extname(entry.name).toLowerCase())
      )
        continue;
      batch.push(fullPath);
      if (batch.length === readBatchSize) await readBatch();
      if (nodes.length >= maxFiles) break;
    }
  }
  // 묶음 크기를 못 채운 나머지
  await readBatch();
  if (pending.length) partial = true;
  nodes.sort((a, b) => a.path.localeCompare(b.path));
  const filePaths = new Set(nodes.map((node) => node.path));
  const aliasConfigs = await loadAliasConfigs(folderPath);
  await markConfiguredEntries(folderPath, nodes, contents, filePaths);
  const edges = new EdgeCollector();
  collectScriptEdges(nodes, contents, filePaths, aliasConfigs, edges);
  collectJavaEdges(nodes, contents, edges);
  collectPythonEdges(nodes, contents, filePaths, edges);
  return { nodes, edges: edges.list(), partial };
}

export async function readCodePreview(
  folderPath: string,
  relativePath: string,
): Promise<string> {
  const root = await realpath(folderPath);
  const filePath = await realpath(path.resolve(root, relativePath));
  if (
    !filePath.startsWith(root + path.sep) ||
    !extensions.has(path.extname(filePath).toLowerCase())
  )
    throw new Error("유효하지 않은 파일 경로입니다.");
  const fileStat = await stat(filePath);
  if (!fileStat.isFile() || fileStat.size > 256 * 1024)
    throw new Error("파일을 미리 볼 수 없습니다.");
  return (await readFile(filePath, "utf8"))
    .split(/\r?\n/)
    .slice(0, 80)
    .join("\n");
}
