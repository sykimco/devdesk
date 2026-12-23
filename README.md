# DevDesk

DevDesk는 로컬 프로젝트의 코드 구조와 개발 기록을 한곳에서 보는 Electron 데스크톱 앱입니다. 프로젝트 폴더를 등록하면 소스 파일의 정적 의존성을 분석하고, Code map에서 폴더 관계와 파일별 참조 방향을 탐색할 수 있습니다. Plan, Notes, Time Tracker, Git 화면도 프로젝트별로 제공합니다.

파일 분석과 기록 저장은 로컬에서 이루어집니다. 계정이나 서버 연결은 필요하지 않으며, 기록은 사용자 데이터 폴더의 `devdesk.sqlite`에 저장됩니다.

## 시작하기

Windows와 Node.js 22.x 기준으로 개발했습니다. 저장소 루트에서 실행합니다.

```powershell
Set-Location devdesk
npm install
npm start
```

앱의 **New Project**에서 분석할 로컬 폴더를 선택합니다. 폴더의 경로를 저장하며 원본 파일을 복사하거나 수정하지 않습니다.

## 현재 구현

| 영역 | 동작 |
| --- | --- |
| 프로젝트 | 폴더 등록, 프로젝트 목록·상세 조회, 고정 |
| Code map | 폴더별 의존 관계, 파일별 들어오는·나가는 관계, 순환 참조와 고립 파일 표시, 코드 미리보기 |
| 정적 분석 | TS/JS의 import·require·타입 전용 참조와 경로 별칭, Java의 import·필드·생성자 주입·상속, Python import |
| Plan | 마일스톤과 핵심 기능의 등록·수정·삭제, 상태 기반 진행률 |
| Notes | 프로젝트별 메모 |
| Time Tracker | 작업 시간 측정, 일별 저장과 기록 조회 |
| Git | 로컬 저장소의 브랜치, 변경 파일, 커밋 기록과 diff 조회 |
| Dashboard | 프로젝트와 작업 시간 요약 |

프로젝트 상세의 탭은 **Overview, Plan, Notes, Time Tracker, Git, Code map**입니다. 프로젝트가 Git 저장소가 아니어도 다른 기능은 사용할 수 있습니다.

> `/search` 화면은 아직 목업 데이터를 사용합니다. 실제 등록 프로젝트를 검색하는 기능으로 소개하거나 시연하지 않습니다.

## 3. 프로젝트 결과물

현재 DevDesk 화면을 샘플 프로젝트와 예시 기록으로 렌더링했습니다.

### Code map

폴더를 노드로 묶고 화살표로 참조 방향을 표시합니다. 선의 숫자는 연결된 파일 관계의 개수입니다.

![Code map의 폴더 관계 그래프](devdesk/docs/images/code-map.png)

**순환 참조 상세** · 주문과 알림 코드에서 서로 참조하는 파일 네 개를 빨간 선으로 확인합니다.

![순환 참조에 포함된 파일 네 개와 연결 방향](devdesk/docs/images/code-map-cycle.png)

**고립 파일 목록** · 들어오는 참조가 없는 파일 후보를 폴더별로 확인합니다.

![legacy 폴더의 고립 파일 후보 두 개](devdesk/docs/images/code-map-isolated.png)

### Dashboard

오늘의 작업 시간, 프로젝트별 진행 상황, 이번 달 작업 기록을 한 화면에서 확인합니다.

![대시보드의 작업 시간과 프로젝트 현황](devdesk/docs/images/dashboard.png)

### Plan

마일스톤별 핵심 기능과 전체 진행률을 확인합니다.

![Plan의 마일스톤과 핵심 기능](devdesk/docs/images/plan.png)

### Notes

프로젝트에 저장한 메모를 목록에서 확인합니다.

![Notes의 프로젝트 메모 목록](devdesk/docs/images/notes.png)

### Time Tracker

오늘의 작업 시간과 일일 목표, 날짜별 기록을 확인합니다.

![측정 중인 Time Tracker의 일일 목표, 작업 시간 요약과 달력](devdesk/docs/images/time-tracker.png)

### Git

현재 브랜치와 최근 커밋을 보고, 변경 파일을 선택해 diff를 확인합니다.

![Git의 파일 변경 내역, diff와 최근 커밋](devdesk/docs/images/git.png)

## Code map 사용 흐름

1. 프로젝트 상세에서 **Code map**을 엽니다. 폴더 구조와 폴더 사이 의존성을 먼저 봅니다.
2. 폴더를 열어 그 안의 파일을 확인하고, 폴더 사이 선을 선택해 실제 파일 관계를 봅니다.
3. 파일을 검색하거나 선택해 해당 파일을 사용하는 쪽과 해당 파일이 사용하는 쪽을 살펴봅니다.
4. 순환 참조나 고립 파일 표시를 통해 추가로 확인할 후보를 찾습니다.

파일이 많을 때 모든 파일과 선을 한 번에 그리면 읽기 어려워집니다. 따라서 폴더 관계를 먼저 집계해 보여주고, 선택한 문제나 파일에 집중해 그래프를 탐색하도록 구성했습니다. 원본 분석 결과와 화면에 표시하는 그래프는 별도로 관리합니다.

### 분석 범위와 한계

- 의존성 분석은 정적 분석입니다. 실행 중 호출, 리플렉션, 프레임워크가 자동 연결하는 관계까지 모두 찾지는 못합니다.
- TS/JS는 `tsconfig`·`jsconfig`의 `paths`, `baseUrl`, `extends`, `references`를 해석합니다. `vite.config`의 코드로 작성된 별칭은 해석하지 않습니다.
- Python import는 프로젝트 안에서 찾을 수 있는 파일에 연결합니다. 실행 시 이름이 결정되는 import는 선으로 확정할 수 없습니다.
- Kotlin, Go, Rust, C# 등 일부 파일은 목록에 나타나지만 의존성 간선은 분석하지 않습니다.
- 읽기 실패, 크기 제한, 탐색 깊이·파일 수 제한으로 분석이 일부만 끝나면 화면에 알립니다. **연결선이 없다는 사실만으로 파일이 사용되지 않는다고 단정하지 않습니다.**

## 구조

```text
devdesk/
├── src/main/              파일 분석, Git 조회, SQLite, IPC 처리
├── src/preload/           렌더러에 허용된 API 노출
├── src/renderer/          React 화면, Redux 상태, 그래프 표시
├── src/vite-env.d.ts      preload API 타입
└── forge.config.ts        Electron Forge 패키징 설정
```

Electron 메인 프로세스에서 파일·DB·Git에 접근하고, 렌더러는 preload를 통해 요청합니다. `contextIsolation: true`와 `nodeIntegration: false`를 유지합니다.

기술 스택: Electron 44, Electron Forge 7, React 19, TypeScript, Redux Toolkit, SQLite (`node:sqlite`), React Flow, Dagre, Tailwind CSS 4와 CSS Modules.

## 검증과 배포 상태

`devdesk` 폴더에서 다음 명령을 실행합니다.

```powershell
npx tsc --noEmit
npm run lint
node --test "src/**/*.test.cjs" "src/**/*.test.mjs"
npm run make
```

최근 확인에서 타입 검사는 통과했고, 린트는 오류 0건·경고 3건, 자동 테스트는 **93개 통과**했습니다. `npm run make`는 설치 파일 생성 명령이며 이번 README 갱신 과정에서 실행하지 않았습니다. 파일 1,500개 분석 시간, 그래프 반응 시간과 메모리 사용량은 아직 측정 결과가 없습니다.

## 라이선스

MIT. 포함된 외부 패키지와 이미지·아이콘은 각 리소스의 라이선스를 따릅니다.
