import styles from './SessionsPage.module.css';

function SessionPage() {
  return (
    <main>
      <section aria-labelledby="active-session-title">
        <header>
          <h2 id="active-session-title">Active Session</h2>
          <p>진행 중</p>
        </header>

        <article>
          <h3>전투 상태 이상 처리 구현</h3>
          <p>프로젝트: Ashen Heaven</p>
          <p>TODO: #12 상태 이상 시스템</p>
          <p>브랜치: feat/battle-status</p>
          <p>상태 이상 효과 구조 설계 및 BattleService 적용 작업 중</p>

          <p aria-label="진행 시간">01:42:36</p>

          <div>
            <button type="button">일시정지</button>
            <button type="button">재개</button>
            <button type="button">세션 종료</button>
            <button type="button">메모 작성</button>
          </div>
        </article>
      </section>

      <section aria-labelledby="analytics-title">
        <header>
          <h2 id="analytics-title">Development Analytics</h2>
          <div aria-label="통계 기간">
            <button type="button">오늘</button>
            <button type="button">이번 주</button>
            <button type="button">이번 달</button>
          </div>
        </header>

        <div>
          <article>
            <h3>총 작업 시간</h3>
            <p>21h 30m</p>
          </article>
          <article>
            <h3>세션 수</h3>
            <p>12회</p>
          </article>
          <article>
            <h3>완료한 TODO</h3>
            <p>5개</p>
          </article>
          <article>
            <h3>평균 집중 시간</h3>
            <p>1h 48m</p>
          </article>
        </div>

        <section aria-labelledby="daily-hours-title">
          <h3 id="daily-hours-title">일별 개발 시간</h3>
          <ul>
            <li>월요일: 2h 30m</li>
            <li>화요일: 4h 12m</li>
            <li>수요일: 3h 45m</li>
            <li>목요일: 5h 20m</li>
            <li>금요일: 3h 10m</li>
            <li>토요일: 1h 50m</li>
            <li>일요일: 0h 43m</li>
          </ul>
        </section>

        <section aria-labelledby="work-types-title">
          <h3 id="work-types-title">작업 유형별 시간</h3>
          <ul>
            <li>기능 구현: 45%</li>
            <li>버그 수정: 24%</li>
            <li>리팩터링: 16%</li>
            <li>문서화: 8%</li>
            <li>테스트: 7%</li>
          </ul>
        </section>
      </section>

      <section aria-labelledby="session-history-title">
        <header>
          <h2 id="session-history-title">Session History</h2>
          <label>
            작업 유형
            <select defaultValue="all">
              <option value="all">전체</option>
              <option value="feature">기능 구현</option>
              <option value="bug-fix">버그 수정</option>
              <option value="refactor">리팩터링</option>
            </select>
          </label>
        </header>

        <table>
          <thead>
            <tr>
              <th scope="col">작업 내용</th>
              <th scope="col">TODO</th>
              <th scope="col">프로젝트</th>
              <th scope="col">날짜 / 시간</th>
              <th scope="col">작업 시간</th>
              <th scope="col">유형</th>
              <th scope="col">상태</th>
              <th scope="col">요약</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>전투 상태 이상 처리 구현</td>
              <td>#12 상태 이상 시스템</td>
              <td>Ashen Heaven</td>
              <td>2026-09-30 14:02</td>
              <td>1h 42m</td>
              <td>기능 구현</td>
              <td>진행 중</td>
              <td>상태 이상 시스템 구현 및 BattleService에 통합</td>
            </tr>
            <tr>
              <td>Skill engine 구조 설계</td>
              <td>#11 Skill engine</td>
              <td>Ashen Heaven</td>
              <td>2026-09-25 09:00</td>
              <td>2h 20m</td>
              <td>기능 구현</td>
              <td>완료</td>
              <td>구조 설계 및 핵심 클래스 구현</td>
            </tr>
            <tr>
              <td>BattleService 리팩터링</td>
              <td>#10 전투 로직 정리</td>
              <td>Ashen Heaven</td>
              <td>2026-09-24 16:30</td>
              <td>1h 15m</td>
              <td>리팩터링</td>
              <td>완료</td>
              <td>중복 로직 제거 및 전투 흐름 개선</td>
            </tr>
            <tr>
              <td>상태 이상 데이터 설계</td>
              <td>#9 상태 데이터</td>
              <td>Ashen Heaven</td>
              <td>2026-09-23 11:20</td>
              <td>2h 05m</td>
              <td>기능 구현</td>
              <td>완료</td>
              <td>데이터 구조 설계 및 상태 이상 타입 정의</td>
            </tr>
            <tr>
              <td>Poison 데미지 구현</td>
              <td>#8 Poison 효과</td>
              <td>Ashen Heaven</td>
              <td>2026-09-22 13:10</td>
              <td>1h 38m</td>
              <td>기능 구현</td>
              <td>완료</td>
              <td>주기 데미지 로직 구현 및 테스트</td>
            </tr>
            <tr>
              <td>Sleep 상태 구현</td>
              <td>#7 Sleep 효과</td>
              <td>Ashen Heaven</td>
              <td>2026-09-21 10:45</td>
              <td>1h 12m</td>
              <td>버그 수정</td>
              <td>완료</td>
              <td>행동 제한 로직 구현 및 버그 수정</td>
            </tr>
          </tbody>
        </table>
      </section>
    </main>
  );
}

export default SessionPage;
