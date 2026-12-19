# DevDesk

## 1. 프로젝트 소개

DevDesk는 로컬 프로젝트의 코드 의존성과 개발 활동을 한 창에서 보는 Electron 데스크톱 앱입니다.
폴더를 열면 파일 간 import 관계를 그래프로 그리고, 파일 하나를 고르면 그 파일을 참조하는 쪽을
역방향으로 따라가 변경 영향 후보를 보여줍니다.

같은 창에서 프로젝트별 계획, 할 일, 작업 시간, Git 변경 현황을 기록합니다.

모든 분석과 저장은 로컬에서 이뤄집니다. 코드를 외부로 보내지 않으며 계정이나 네트워크 연결이
필요하지 않습니다. 기록은 사용자 데이터 폴더의 SQLite 파일(`devdesk.sqlite`)에 저장됩니다.

분석 범위는 정적 분석까지입니다. 실제 실행 경로 추적, 타입 수준 참조 분석, 리팩터링 자동 적용은
다루지 않습니다.

### 디렉토리 구조

```
.
└── devdesk/
    ├── src/
    │   ├── main/              # Electron 메인 프로세스. 파일 접근과 DB 는 여기서만
    │   │   ├── project/       # 코드맵과 프로젝트 분석기
    │   │   ├── database/      # SQLite 리포지토리와 마이그레이션
    │   │   ├── timeTracker/   # 작업 시간 측정
    │   │   └── git/           # Git 상태와 diff 조회
    │   ├── preload/           # contextBridge 로 렌더러에 노출하는 API
    │   └── renderer/          # React 화면
    │       ├── app/           # 라우터와 레이아웃
    │       └── pages/         # 기능별 화면
    ├── forge.config.ts        # Electron Forge 패키징 설정
    └── package.json
```

## 2. 프로젝트 정보

### 기술 및 사용 환경

| 영역 | 기술 |
| --- | --- |
| 데스크톱 | Electron 44, Electron Forge 7, Vite |
| 화면 | React 19, TypeScript (strict), React Router 7, Redux Toolkit, Tailwind CSS 4 |
| 그래프 | React Flow (`@xyflow/react`), Dagre |
| 저장소 | `node:sqlite` (Node 내장 SQLite) |
| 테스트 | Node 내장 테스트 러너 (`node:test`) |

로컬 개발에는 Node.js 22.x를 사용합니다. Windows에서 개발하고 확인했으며,
아래 명령은 Windows PowerShell 기준입니다.

### 설치 및 실행

`devdesk` 폴더에서 실행합니다.

```powershell
Set-Location devdesk
npm install
npm start
```

앱이 뜨면 **새 프로젝트**에서 분석할 로컬 폴더를 고릅니다.
고른 경로는 SQLite에 저장되며, 폴더 자체는 복사하지 않고 그 자리에서 읽습니다.

### 빌드 및 테스트

```powershell
npm run make
node --test "src/**/*.test.cjs" "src/**/*.test.mjs"
```

`npm run make` 는 Electron Forge 메이커로 설치 파일을 만듭니다.
Windows(Squirrel)와 zip 메이커로 확인했고, deb와 rpm 설정은 들어 있으나 검증하지 않았습니다.

테스트는 9개 파일 34개가 통과합니다. SQLite 리포지토리와 마이그레이션, 코드맵 분석기와 작업 시간 측정 로직을 다룹니다. 코드맵 분석기 테스트는 경로 별칭, 중첩 설정,
설정이 없는 경우 세 가지를 합성 프로젝트로 검증합니다.

### 구현 목록

| 영역 | 구현된 기능 |
| --- | --- |
| 프로젝트 | 로컬 폴더 선택과 프로젝트 등록, 목록과 상세 조회, 일일 목표 설정 |
| 코드맵 | import, require, 동적 import 추출, 전체와 모듈과 집중 뷰 전환, 역방향 영향 범위 강조, 노드 선택 시 파일 미리보기 |
| 경로 해석 | 상대 경로, tsconfig 과 jsconfig 의 `paths` 와 `baseUrl`, `extends` 와 `references` 추적 |
| 계획 | 버전별 기능 목록 작성과 수정, 마일스톤 타임라인 |
| 할 일 | 프로젝트별 todo 생성, 수정, 완료, 삭제 |
| 작업 시간 | 프로젝트별 측정 시작과 일시정지, 일별 기록 조회 |
| Git | 변경 파일 현황과 파일별 diff 조회 |
| 대시보드 | 프로젝트 진행률과 작업 시간 요약, 전체 검색 |


### 사용 예시

1. **새 프로젝트**에서 분석할 로컬 폴더를 고르고 이름을 입력합니다.
2. 프로젝트 상세의 **Code Map** 탭에서 전체 뷰로 파일 관계를 확인합니다.
3. 파일이 많으면 **모듈 뷰**로 바꿔 폴더 단위로 묶어 봅니다.
4. 왼쪽 탐색기에서 파일 하나를 고르면 **집중 뷰**로 바뀌어, 그 파일과 직접 연결된 노드만 남습니다.
   그 파일을 참조하는 쪽이 함께 강조돼 수정 시 확인할 후보를 알 수 있습니다.
5. 노드를 누르면 해당 파일의 앞부분을 바로 읽습니다.
6. **Plan**, **TODO**, **Git** 탭에서 계획과 할 일을 기록하고, 상단에서 작업 시간을 측정합니다.

## 3. 프로젝트 결과물

### 기능별 시연 화면

<!-- TODO: 스크린샷 또는 GIF. 최소 코드맵 1장은 필수입니다.
     docs/images/ 에 넣고 각 행에 ![](docs/images/파일명.png) 를 붙이세요. -->

| 화면 | 확인할 항목 |
| --- | --- |
| 대시보드 (`/`) | 프로젝트별 진행률과 작업 시간 요약 |
| 프로젝트 상세 — Code Map | 전체, 모듈, 집중 뷰 전환과 변경 영향 후보 강조 |
| 프로젝트 상세 — Plan | 버전별 기능 목록과 마일스톤 타임라인 |
| 프로젝트 상세 — Git | 변경 파일 현황과 파일별 diff |
| 작업 시간 (`/time-tracker`) | 프로젝트별 측정과 일별 기록 |
| 검색 (`/search`) | 프로젝트, 계획, 할 일 통합 검색 |

### 구현에서 해결한 문제

**전체 그래프가 오히려 안 보이는 문제.** 파일이 늘면 전체 관계도는 선이 뭉쳐 읽을 수 없게 됩니다.
한 번에 보여주는 대신 범위를 좁히는 쪽을 택했습니다. 폴더 단위로 노드를 묶는 모듈 뷰,
고른 파일과 직접 연결된 것만 남기는 집중 뷰로 나누고 집중 뷰는 최대 14개,
영향 범위는 최대 20개 노드로 제한한 뒤 숨긴 수를 함께 표시합니다.
분석 결과를 만드는 쪽과 화면용으로 바꾸는 쪽을 나눠서, 같은 분석 결과를 세 뷰가 다시 씁니다.
[buildCodeMapView](devdesk/src/renderer/pages/code-map/buildCodeMapView.ts) /
[findImpactedNodeIds](devdesk/src/renderer/pages/code-map/findImpactedNodeIds.ts)

**경로 별칭 때문에 간선이 끊기는 문제.** 처음에는 상대 경로 import 만 추출해서,
`@/components/Button` 처럼 별칭을 쓰는 프로젝트에서는 관계가 통째로 빠졌습니다.
tsconfig 과 jsconfig 의 `paths` 와 `baseUrl` 을 읽어 별칭을 해석하도록 했습니다.
설정 파일은 주석과 끝 쉼표를 허용하므로 문자열 리터럴을 보존하면서 주석만 걷어내는
파서를 따로 두었고, `extends` 와 `references` 로 나뉜 설정도 따라갑니다.
여러 설정이 같은 별칭을 다른 폴더로 쓰는 경우를 위해 파일에 가까운 설정부터 시도합니다.
경로 별칭, 중첩 설정, 설정 없음 세 경우를 합성 프로젝트로 검증했고,
개선 전 코드에서는 앞의 두 테스트가 실패해 변경 범위를 확인했습니다.
[codeMapAnalyzer](devdesk/src/main/project/codeMapAnalyzer.ts) /
[테스트](devdesk/src/main/project/codeMapAnalyzer.test.cjs)

**화면이 로컬 파일에 직접 닿지 않게 하는 문제.** 렌더러에 Node API 를 열면 화면 코드가
파일 시스템에 바로 접근하게 됩니다. `contextIsolation: true`, `nodeIntegration: false` 로 두고
파일 읽기와 DB 작업은 전부 메인 프로세스에 두었습니다. 화면은 preload 가 contextBridge 로
노출한 함수만 호출하며, 그 경계가 IPC 핸들러 35개입니다.
[메인 프로세스](devdesk/src/main/index.ts) / [preload](devdesk/src/preload/index.ts)

## 4. Contribute

코드맵 분석기의 경로 해석 사례, 큰 프로젝트에서의 그래프 동작, 테스트 추가를 기여로 다룰 수 있습니다.

1. 작업 범위가 드러나는 브랜치에서 수정합니다.
2. `node --test "src/**/*.test.cjs" "src/**/*.test.mjs"` 를 실행해 통과를 확인합니다.
3. PR 에 변경 이유, 재현 절차, 검증 결과를 적습니다.

## 5. LICENSE

MIT. 아래 외부 라이브러리는 각 프로젝트의 라이선스를 따릅니다.

## 6. 외부 리소스

| 리소스 | 사용처 | 라이선스 및 출처 |
| --- | --- | --- |
| Electron | 데스크톱 앱 런타임 | MIT, [저장소](https://github.com/electron/electron/blob/main/LICENSE) |
| React | 화면 구성 | MIT, [저장소](https://github.com/facebook/react/blob/main/LICENSE) |
| React Flow (`@xyflow/react`) | 코드맵 그래프 렌더링 | MIT, [저장소](https://github.com/xyflow/xyflow/blob/main/LICENSE) |
| Dagre (`@dagrejs/dagre`) | 그래프 노드 배치 | MIT, [저장소](https://github.com/dagrejs/dagre/blob/master/LICENSE) |
| Redux Toolkit | 화면 상태 관리 | MIT, [저장소](https://github.com/reduxjs/redux-toolkit/blob/master/LICENSE) |
| Tailwind CSS | 스타일 | MIT, [저장소](https://github.com/tailwindlabs/tailwindcss/blob/main/LICENSE) |

<!-- TODO: public/icons 의 SVG 아이콘 출처를 확인해 위 표에 한 줄 추가하세요.
     직접 그린 것이면 "직접 제작"으로 적고, Feather 나 Lucide 등에서 가져왔거나
     참고했다면 해당 라이선스와 출처를 적어야 합니다. -->
