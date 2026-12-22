# AGENTS.md

적용 범위: 이 저장소 전체. 코딩 에이전트는 작업 전에 이 문서와 실제 소스 코드를 읽는다.
이 문서는 현재 구현 상태와 목표 설계를 구분한다. 계획된 기능을 이미 구현된 것으로 가정하지 않는다.
UI 를 고치기 전에 DESIGN.md 를 읽는다.

## 1. 프로젝트 개요

DevDesk 는 로컬 프로젝트의 코드 의존성과 개발 활동을 한 창에서 보는 Electron 데스크톱 앱이다.
폴더를 열면 파일 간 import 관계를 그래프로 그리고, 파일 하나를 고르면 그 파일을 참조하는 쪽을
역방향으로 따라가 변경 영향 후보를 보여준다. 같은 창에서 프로젝트별 계획, 할 일, 작업 시간,
Git 변경 현황을 기록한다.

모든 분석과 저장은 로컬에서 이뤄진다. 코드를 외부로 보내지 않으며 계정이나 네트워크 연결이
필요하지 않다. 기록은 사용자 데이터 폴더의 `devdesk.sqlite` 에 저장된다.

**제품 경계** — 분석 범위는 정적 분석까지다. 실행 경로 추적, 타입 수준 참조 분석,
리팩터링 자동 적용은 다루지 않는다. 요구 없이 추가하지 않는다.

**핵심 시나리오**
1. 새 프로젝트에서 분석할 로컬 폴더를 고른다.
2. 프로젝트 상세의 Health 탭에서 검사 결과(순환 참조, 규칙 위반, 안 쓰는 파일)를 본다.
3. 항목을 누르면 그 문제에 걸린 파일만 그래프로 보고, 문제 선은 빨갛게 강조된다.
4. 파일을 누르거나 찾으면 그 파일을 고쳤을 때 영향받을 수 있는 파일을 본다.
5. 규칙(예: controller ↛ repository)을 프로젝트별로 추가한다. 폴더 구조 보기로 전체를 폴더 단위로 본다.
6. Plan, TODO, Git 탭에서 기록하고 상단에서 작업 시간을 측정한다.

## 2. 명령어

`devdesk` 폴더에서 실행한다.

```bash
npm install
npm start          # Electron Forge + Vite 개발 실행
npm run make       # 설치 파일 생성
npm run lint       # eslint
npx tsc --noEmit   # 타입 검사
node --test "src/**/*.test.cjs" "src/**/*.test.mjs"   # 테스트
```

`package.json` 에 `test` 스크립트는 아직 없다. 위 명령을 직접 쓴다.

## 3. 구조

```
.
└── devdesk/
    ├── src/
    │   ├── main/                 # Electron 메인 프로세스. 파일 접근과 DB 는 여기서만
    │   │   ├── index.ts          # 윈도우 생성, IPC 핸들러 등록
    │   │   ├── project/          # codeMapAnalyzer, projectAnalyzer
    │   │   ├── database/         # db.ts, 리포지토리, 마이그레이션
    │   │   ├── timeTracker/      # 작업 시간 측정
    │   │   └── git/              # gitInspector
    │   ├── preload/index.ts      # contextBridge 로 window.devdesk 노출
    │   ├── vite-env.d.ts         # window.devdesk 타입 선언
    │   └── renderer/
    │       ├── app/              # router.tsx, store.ts, App.tsx
    │       ├── features/         # Redux 슬라이스 (projects, plans, time-tracker)
    │       ├── pages/            # 기능별 화면
    │       ├── shared/           # 공통 컴포넌트, 훅, 유틸, 타입
    │       └── styles/           # tokens.css, global.css, palette.ts
    └── forge.config.ts
```

## 4. 기술 스택

- Electron 44, Electron Forge 7, Vite 5
- React 19, TypeScript 5.1 (`strict: true`), React Router 7, Redux Toolkit
- Tailwind CSS 4 + CSS Modules
- React Flow (`@xyflow/react`) 13, Dagre
- `node:sqlite` (Node 내장)
- `node:test` (테스트 러너)
- 개발은 Node.js 22.x, Windows 기준

## 5. 에이전트 작업 원칙

1. 요청 범위를 이해하고 영향 파일을 확인한 다음 **최소 변경**으로 구현한다.
2. 파일, 함수, IPC 채널, 타입이 실제로 있는지 확인한다. 추측으로 경로를 만들지 않는다.
3. 한 번에 검증 가능한 하나의 단위로 개발한다. 기본 순서는
   DB → 리포지토리 → IPC 핸들러 → preload → 타입 선언 → 렌더러.
4. 기존 CSS Modules, 페이지 구조, 라우팅, 사용자 흐름을 보존한다.
   연동을 이유로 UI 를 통째로 재작성하지 않는다.
5. 새 라이브러리와 아키텍처를 정당한 요구 없이 추가하지 않는다.
   **요청을 충족하는 가장 단순한 설계부터 검토한다.**
6. `contextIsolation`, `nodeIntegration`, preload 경계, 경로 검증 코드는 특히 신중히 다룬다.
   테스트 편의를 위해 보안 설정을 해제하지 않는다.
7. git push, 브랜치 변경, 대규모 리포맷, 파일 삭제는 명시적 요청 없이 실행하지 않는다.
8. **prettier 를 폴더 단위로 돌리지 않는다.** 건드리지 않은 파일까지 포맷이 바뀌어 diff 가 더러워진다.
   수정한 파일만 지정한다.
9. 끝나면 수정 파일, 설계 이유, 실행한 검증과 결과, 미확인 사항을 간결히 보고한다.
   **실행하지 않은 검증을 통과했다고 말하지 않는다.**

## 6. 프로세스 경계 — 필수 불변 조건

- 렌더러는 Node API 에 직접 접근하지 않는다. `contextIsolation: true`,
  `nodeIntegration: false` 를 유지한다. 이 값을 바꾸지 않는다.
- 파일 읽기, DB 작업, Git 실행은 **전부 메인 프로세스**에 둔다.
- 렌더러는 preload 가 `contextBridge` 로 노출한 `window.devdesk` 함수만 호출한다.
- IPC 핸들러를 추가하면 **네 곳을 함께 고친다.**
  `src/main/index.ts` → `src/preload/index.ts` → `src/vite-env.d.ts` → 호출하는 렌더러 코드.
  하나라도 빠지면 타입만 맞고 런타임에 깨진다.
- IPC 핸들러는 렌더러 입력을 신뢰하지 않는다. 프로젝트 ID 는 `requireProject` 로 검증하고,
  경로 입력은 `..` 포함 여부와 길이를 확인한다.
- 개발자 도구는 개발 실행에서만 연다. `MAIN_WINDOW_VITE_DEV_SERVER_URL` 분기 안에 둔다.
  패키징된 앱에서 열리면 사용자가 콘솔로 `window.devdesk` 를 직접 호출할 수 있다.

## 7. 데이터베이스

- `node:sqlite` 의 `DatabaseSync` 를 쓴다. 파일 위치는 `app.getPath("userData")/devdesk.sqlite`.
- 스키마의 단일 기준은 `src/main/database/db.ts` 의 `initDatabase()` 다.
  모든 테이블은 `CREATE TABLE IF NOT EXISTS` 로 만든다.
- 현재 테이블 8개: `projects`, `project_features`, `plan_versions`, `plan_items`,
  `todos`, `daily_work_times`, `app_settings`, `dependency_rules`.
  app_settings 키: daily_goal_minutes, dashboard_collapsed_sections.
  `app_settings` 키: `daily_goal_minutes`, `dashboard_collapsed_sections`.
  `dependency_rules` 는 Health 탭의 프로젝트별 규칙이다. 프로젝트를 지우면 같이 지워진다(`ON DELETE CASCADE`).
  `data_map_rules` 와 `projects.daily_goal_minutes` 는 생성문이 빠졌으나 기존 DB 에는 남아 있다.
  읽는 코드가 없으므로 그대로 두어도 된다.
- 기존 DB 에 컬럼을 추가해야 하면 `todoMigration.ts`, `projectGoalMigration.ts` 처럼
  **멱등한 마이그레이션 함수**를 만들어 `initDatabase()` 에서 호출한다.
  이미 적용된 마이그레이션 함수의 동작을 바꾸지 않는다.
- `PRAGMA foreign_keys = ON` 을 유지한다.
- 사용자의 로컬 DB 를 무단으로 삭제하거나 초기화하지 않는다.

## 8. 렌더러 규칙

- 라우트는 `src/renderer/app/router.tsx` 에만 정의한다. `createHashRouter` 를 쓴다.
  **없는 경로로 `navigate()` 하지 않는다.** 현재 경로는
  `/`, `/projects`, `/projects/new`, `/projects/:id`,
  `/time-tracker`, `/sessions`, `/search` 뿐이다.
- 프로젝트 상세의 하위 화면은 라우트가 아니라 `?tab=` 쿼리 파라미터다.
  탭 키: `overview`, `plan`, `todo`, `time-tracker`, `git`, `codemap`.
  대시보드 등에서 이동할 때는 `/projects/${id}?tab=todo` 형태를 쓴다.
- 서버 상태에 해당하는 데이터(프로젝트, 계획)는 Redux 슬라이스로 관리한다.
  화면 로컬 상태(모달, 입력값)는 `useState` 를 쓴다. 같은 데이터를 두 곳에 저장하지 않는다.
- 스타일은 CSS Modules 로 작성하고 색상은 DESIGN.md 의 토큰을 쓴다.
  **컴포넌트에 색상 리터럴을 직접 쓰지 않는다.**
- 비동기 화면은 로딩, 실패, 빈 상태를 모두 처리한다.

## 9. 의존성 분석기와 Health 검사 주의

`src/main/project/codeMapAnalyzer.ts` 를 고칠 때.

- import 추출은 정규식 기반이다. 상대 경로와 비상대 경로를 모두 잡은 뒤
  `specifier.startsWith(".")` 로 분기한다.
- 경로 별칭은 tsconfig 과 jsconfig 의 `paths`, `baseUrl` 로 해석한다.
  `extends` 와 `references` 를 따라가며, 깊이 4, 설정 12개를 상한으로 둔다.
- 설정 파일은 주석과 끝 쉼표를 허용하므로 `JSON.parse` 가 아니라 `parseJsonc` 를 쓴다.
  문자열 리터럴을 보존하면서 주석만 제거해야 한다.
- 여러 설정이 같은 별칭을 다른 폴더로 쓸 수 있으므로, 파일에 가까운 설정부터 시도한다.
- `vite.config` 의 `resolve.alias` 는 코드라서 읽지 않는다. 이 제한을 문서에 유지한다.
- 외부 패키지 import 는 스캔한 파일 집합에 없으므로 자연히 간선이 생기지 않는다.
  별도로 거르지 않는다.
- 간선은 `relation` 으로 종류를 나눈다. 두 파일 사이에는 가장 강한 관계 하나만 남긴다
  (`extends` > `implements` > `field` > `constructor` > `import` > `type`).
  - TS/JS: `import type`, `export type`, 중괄호 안 이름이 전부 `type` 이면 `type`, 아니면 `import`.
  - Java: import, `private final` 같은 필드, 생성자 파라미터, `extends`/`implements`,
    그리고 같은 패키지 타입의 본문 사용을 읽는다. 제네릭 인자(`JpaRepository<Order, Long>` 의 `Order`)는
    상속이 아니라 `import` 다. static import 는 선으로 만들지 않는다.
  - Kotlin, Python 등은 노드만 만들고 간선은 아직 없다.
- 주석과 문자열은 `stripComments` 로 걷어낸 뒤 읽는다. 주석 처리된 import 와 필드는 선이 아니다.
- 정적 분석으로 못 찾는 의존성이 있다. Spring 이 component scan 으로 부르는 설정과 진입점,
  이벤트 리스너, IPC 채널 문자열, HTTP URL, 리플렉션. 선이 없다고 죽은 코드라고 단정하지 않는다.
- 노드 수 상한(집중 뷰 14, 영향 범위 20)을 바꾸면 숨긴 수 표시도 함께 확인한다.
- 이 파일을 바꾸면 `codeMapAnalyzer.test.cjs` 를 반드시 실행한다.
- 노드의 `entryReason` 은 import 없이도 실행되는 파일 표시다. Spring 진입점 어노테이션, 테스트,
  설정 파일, 얕은 위치의 `main`/`index`, 설정과 `index.html` 이 문자열로 지정한 시작 파일,
  프로젝트 밖 인터페이스를 구현한 Spring 빈이 해당한다.
- 검사는 `src/renderer/pages/code-map/healthChecks.ts` 의 순수 함수다. 검사마다 세는 선이 다르다.
  - 순환 참조: `type` 선을 뺀다. 타입 import 는 실행 중 순환을 만들지 않는다.
  - 안 쓰는 파일: `type` 선도 쓰임으로 센다. `entryReason` 이 있거나 선을 못 읽는 언어는 뺀다.
  - 규칙 위반: 모든 선을 센다. 타입 import 도 방향 위반이다. 규칙 경로는 폴더 이름 단위로 맞춘다.
- 문제 색은 빨강(`GRAPH_COLORS.issue`)이다. 노랑은 service 노드 색과 겹쳐서 쓰지 않는다.

## 10. 테스트

- 러너는 Node 내장 `node:test` 다. 파일명은 `*.test.cjs` 또는 `*.test.mjs`.
- `.cjs` 테스트는 `require.extensions[".ts"]` 훅으로 TypeScript 를 그 자리에서 변환한다.
  기존 테스트 파일의 상단 규약을 그대로 따른다.
- 외부 입력을 다루는 코드(분석기, 파서, 마이그레이션)는 합성 프로젝트를 만들어 검증한다.
- 수정한 영역의 테스트를 만들고 실행한다. 환경 제약으로 못 돌리면 그 사실을 그대로 보고한다.
- 현재 88개가 통과한다. 이 수가 줄면 이유를 보고한다.

## 11. 알려진 상태

작업 전에 알아야 할 현재 상태다. 고칠 때 이 목록도 갱신한다.

- `SearchPage.tsx` 는 아직 `shared/data/mockData.ts` 를 쓴다. 실제 데이터로 바꿔야 한다.
  `mockData.ts` 를 쓰는 마지막 화면이다.
- `package.json` 의 `description` 이 Electron Forge 템플릿 기본값이다.
- `npm run lint` 는 통과한다. 경고 3건(non-null 단언)은 남아 있다.
- CI 가 없다.
- 데이터맵 기능은 제거됐다. 되살리려면 커밋 이력을 참고한다.

## 12. 커밋과 보고

- Conventional Commit 형식의 영어 커밋 메시지를 쓴다 (`feat:`, `fix:`, `refactor:`,
  `test:`, `docs:`, `chore:`).
- 사용자가 요청하지 않으면 커밋과 푸시를 하지 않는다.
- 끝나면 보고한다: 무엇을 구현했는가 / 어떤 파일을 바꿨는가 / 어떤 검증을 실행했고
  결과가 어떠했는가 / 남은 위험과 다음 작업은 무엇인가.

## 13. 요구가 모호할 때

1. 먼저 실제 코드, README.md, 이 문서, DESIGN.md 를 확인한다.
2. 데이터 무결성과 프로세스 경계에 영향을 주는 불명확한 사항은 가정을 명시하고 사용자에게 확인한다.
3. 단순 구현 세부사항은 현재 구조를 따르는 보수적인 기본값을 쓴다.
4. 우선순위: 핵심 흐름의 안전성과 재현성 > 기능 수 > 추상화.
 
 ## 14. 페이지 코드의 책임과 상태 관리

- 변경 전에 화면 진입 → 데이터 로딩 → 사용자 동작 → 저장과 갱신 흐름을 확인한다.
- 페이지에서 어떤 데이터를 가져오고 어떤 섹션을 표시하는지 읽을 수 있게 구성한다.
- 계산·필터링·변환은 UI나 IPC 없이 검증할 수 있으면 순수 함수로 둔다.
- 섹션이 자체 입력이나 표시 상태를 가질 때는 그 섹션에서 관리한다.
  여러 섹션이 같은 상태를 읽거나 바꾸면 가장 가까운 공통 부모에서 관리한다.
- 원본 데이터에서 계산할 수 있는 값을 별도 상태에 복제하지 않는다.
  파생 값을 맞추기 위한 useEffect를 추가하기 전에 렌더링 중 계산할 수 있는지 확인한다.
- 로딩, 실패, 데이터 없음, 결과 0건을 화면에서 구분한다.
- 파일을 나눌 때는 각 파일의 책임을 한 문장으로 설명할 수 있어야 한다.
  코드 길이만 줄이기 위한 래퍼, 훅, 공용 컴포넌트는 추가하지 않는다.
  한 문장으로 설명이 안 되면 나눈다. 다만 나눈 뒤 각 파일이 다시 한 문장으로 설명돼야 하고, 줄 수를 줄이려고 나누지는 않는다.
- 리팩터링은 한 번에 한 사용자 흐름으로 제한하고, 전후 동작을 확인한다.