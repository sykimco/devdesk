import React from 'react'

function PlanContent() {
  return (
         <main>
        <section aria-labelledby="overall-progress-title">
            <h2 id="overall-progress-title">전체 진행률</h2>

            <p>40%</p>
            <progress value={2} max={5}>
            2 / 5
            </progress>

            <h3>2 / 5 완료</h3>
            <p>v1.0 MVP 기준</p>
            <p>핵심 기능을 중심으로 한 전체 개발 계획의 진행률입니다.</p>

            <dl>
            <div>
                <dt>완료</dt>
                <dd>2개 기능</dd>
            </div>
            <div>
                <dt>진행 중</dt>
                <dd>1개 기능</dd>
            </div>
            <div>
                <dt>연결된 TODO</dt>
                <dd>28개 작업</dd>
            </div>
            </dl>
        </section>

        <section aria-labelledby="feature-plan-title">
            <header>
            <div>
                <h2 id="feature-plan-title">핵심 기능 계획</h2>
                <p>v1.0 MVP를 위한 주요 개발 계획입니다.</p>
            </div>

            <label>
                버전
                <select defaultValue="all">
                <option value="all">전체 버전</option>
                <option value="v1.0">v1.0</option>
                <option value="v1.1">v1.1</option>
                </select>
            </label>
            </header>

            <ol>
            <li>
                <article>
                <p>01</p>
                <h3>프로젝트 등록 기능</h3>
                <p>프로젝트 생성, 열기, 설정 관리 등 기본 프로젝트 관리 기능</p>
                <p>상태: 완료</p>
                <progress value={100} max={100}>100%</progress>
                <p>진행률: 100%</p>
                <p>연결된 TODO: 6 / 6</p>
                <p>버전: v1.0</p>
                <button type="button" aria-label="프로젝트 등록 기능 메뉴">
                    더 보기
                </button>
                </article>
            </li>

            <li>
                <article>
                <p>02</p>
                <h3>TODO 관리 기능</h3>
                <p>작업 생성, 상태 관리, 필터링, 우선순위 설정 등</p>
                <p>상태: 진행 중</p>
                <progress value={60} max={100}>60%</progress>
                <p>진행률: 60%</p>
                <p>연결된 TODO: 6 / 10</p>
                <p>버전: v1.0</p>
                <button type="button" aria-label="TODO 관리 기능 메뉴">
                    더 보기
                </button>
                </article>
            </li>

            <li>
                <article>
                <p>03</p>
                <h3>Session Logger</h3>
                <p>개발 세션 기록, 자동 타이머, 작업 내역 추적</p>
                <p>상태: 완료</p>
                <progress value={100} max={100}>100%</progress>
                <p>진행률: 100%</p>
                <p>연결된 TODO: 5 / 5</p>
                <p>버전: v1.0</p>
                <button type="button" aria-label="Session Logger 메뉴">
                    더 보기
                </button>
                </article>
            </li>

            <li>
                <article>
                <p>04</p>
                <h3>Git Snapshot</h3>
                <p>Git 커밋 기록, 변경사항 스냅샷, 세션 연동</p>
                <p>상태: 예정</p>
                <progress value={0} max={100}>0%</progress>
                <p>진행률: 0%</p>
                <p>연결된 TODO: 0 / 4</p>
                <p>버전: v1.1</p>
                <button type="button" aria-label="Git Snapshot 메뉴">
                    더 보기
                </button>
                </article>
            </li>

            <li>
                <article>
                <p>05</p>
                <h3>Code Map</h3>
                <p>프로젝트 코드 구조 시각화, 의존성 분석</p>
                <p>상태: 예정</p>
                <progress value={0} max={100}>0%</progress>
                <p>진행률: 0%</p>
                <p>연결된 TODO: 0 / 3</p>
                <p>버전: v1.1</p>
                <button type="button" aria-label="Code Map 메뉴">
                    더 보기
                </button>
                </article>
            </li>
            </ol>
        </section>

        <aside aria-label="계획 요약">
            <section aria-labelledby="milestones-title">
            <header>
                <h2 id="milestones-title">마일스톤</h2>
                <button type="button">전체 보기</button>
            </header>

            <ol>
                <li>
                <h3>v1.0 MVP</h3>
                <p>2024. 10. 31. (목)</p>
                <p>상태: 진행 중</p>
                <ul>
                    <li>프로젝트 등록 기능 — 완료</li>
                    <li>TODO 관리 기능 — 진행 중</li>
                    <li>Session Logger — 완료</li>
                </ul>
                </li>
                <li>
                <h3>v1.1 확장 기능</h3>
                <p>2024. 11. 30. (토)</p>
                <p>상태: 예정</p>
                <ul>
                    <li>Git Snapshot</li>
                    <li>Code Map</li>
                </ul>
                </li>
                <li>
                <h3>v2.0 고도화</h3>
                <p>2024. 12. 31. (화)</p>
                <p>상태: 예정</p>
                <ul>
                    <li>Data Map</li>
                    <li>팀 협업 기능</li>
                    <li>플러그인 시스템</li>
                </ul>
                </li>
            </ol>
            </section>

            <section aria-labelledby="upcoming-goals-title">
            <header>
                <h2 id="upcoming-goals-title">다가오는 목표</h2>
                <button type="button">더 보기</button>
            </header>

            <ul>
                <li>TODO 관리 기능 완료 — 2024. 10. 16. (수)</li>
                <li>v1.0 MVP 출시 — 2024. 10. 31. (목)</li>
                <li>Git Snapshot 구현 시작 — 2024. 11. 01. (금)</li>
            </ul>
            </section>

            <section aria-labelledby="version-scope-title">
            <header>
                <h2 id="version-scope-title">버전 범위</h2>
                <button type="button">더 보기</button>
            </header>

            <ul>
                <li>
                <span>v1.0 MVP</span>
                <progress value={2} max={3}>2 / 3</progress>
                <span>2 / 3</span>
                </li>
                <li>
                <span>v1.1 확장 기능</span>
                <progress value={0} max={2}>0 / 2</progress>
                <span>0 / 2</span>
                </li>
            </ul>
            </section>
        </aside>
        </main>
  )
}

export default PlanContent