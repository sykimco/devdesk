import React from 'react'
import { ProjectRecord } from '../../../main/database/projectRepository';

type OverviewProps = {
  project: ProjectRecord
}

function OverviewPage({project}:OverviewProps) {
  return (
    <main>
      <section aria-labelledby="continue-working-title">
        <header>
          <h2 id="continue-working-title">Continue Working</h2>
          <p>최근 작업 내용을 확인하고 이어서 개발을 진행하세요.</p>
          <p>{project.name}</p>
          <p>{project.description}</p>
          <p>{project.projectPath}</p>
        </header>

        <article>
          <header>
            <h3>마지막으로 작업한 내용</h3>
            <span>진행 중</span>
          </header>

          <h4>전투 상태 이상 시스템 구현</h4>
          <p>
            StatusType 추가 및 HP/MP 회복 로직 분리,
            SkillEffectData 구조 수정
          </p>

          <dl>
            <div>
              <dt>마지막 작업</dt>
              <dd>2026-09-30 14:02 (3일 전)</dd>
            </div>
            <div>
              <dt>누적 작업 시간</dt>
              <dd>3h 42m</dd>
            </div>
            <div>
              <dt>연결된 TODO</dt>
              <dd>#12 상태 이상 시스템</dd>
            </div>
            <div>
              <dt>작업 메모</dt>
              <dd>SkillEffectData 구조 수정, HP/MP 회복 로직 분리 완료.</dd>
            </div>
          </dl>
        </article>

        <article>
          <header>
            <h3>다음에 진행할 작업</h3>
            <span>High</span>
          </header>

          <h4>Poison Damage 구현</h4>
          <p>Poison 상태의 지속 데미지 처리, 스택 적용 및 해제 로직 구현</p>

          <dl>
            <div>
              <dt>예상 작업 시간</dt>
              <dd>2h 30m</dd>
            </div>
            <div>
              <dt>관련 모듈</dt>
              <dd>BattleService, StatusEffect</dd>
            </div>
            <div>
              <dt>연결된 TODO</dt>
              <dd>#16 상태 이상 데미지</dd>
            </div>
            <div>
              <dt>우선순위</dt>
              <dd>High</dd>
            </div>
          </dl>

          <button type="button">이어서 작업하기</button>
          <button type="button">TODO 보기</button>
        </article>

        <figure>
          <figcaption>프로젝트 일러스트 영역</figcaption>
        </figure>
      </section>

      <section aria-labelledby="project-progress-title">
        <h2 id="project-progress-title">Project Progress</h2>
        <p>전체 진행률: 58%</p>
        <p>14 / 24 완료</p>

        <dl>
          <div>
            <dt>전체</dt>
            <dd>24</dd>
          </div>
          <div>
            <dt>완료</dt>
            <dd>14</dd>
          </div>
          <div>
            <dt>진행 중</dt>
            <dd>3</dd>
          </div>
          <div>
            <dt>대기</dt>
            <dd>6</dd>
          </div>
          <div>
            <dt>막힘</dt>
            <dd>1</dd>
          </div>
        </dl>

        <p>TODO 기준 진행률 (완료 / 전체)</p>
      </section>

      <section aria-labelledby="git-snapshot-title">
        <header>
          <h2 id="git-snapshot-title">Git Snapshot</h2>
          <span>Clean Working Directory</span>
        </header>

        <article>
          <h3>마지막 커밋</h3>
          <p>feat: 상태 이상 시스템 구조 구현</p>
          <p>SHA: a3f8c2d</p>
          <p>3일 전</p>
          <button type="button">View in Git</button>
        </article>

        <p>원격 브랜치: origin/feat/battle-status</p>
        <p>Ahead: 2</p>
        <p>Behind: 0</p>

        <dl>
          <div>
            <dt>Modified</dt>
            <dd>3</dd>
          </div>
          <div>
            <dt>Added</dt>
            <dd>1</dd>
          </div>
          <div>
            <dt>Deleted</dt>
            <dd>0</dd>
          </div>
          <div>
            <dt>Untracked</dt>
            <dd>1</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="upcoming-tasks-title">
        <header>
          <div>
            <h2 id="upcoming-tasks-title">Upcoming Tasks</h2>
            <p>다음에 진행할 작업을 확인하세요.</p>
          </div>
          <button type="button">View All</button>
        </header>

        <ul>
          <li>
            <input type="checkbox" aria-label="Poison Damage 구현 완료" />
            <strong>Poison Damage 구현</strong>
            <p>Poison 상태 지속 데미지 처리 및 스택 로직</p>
            <span>High</span>
            <span>2h 30m</span>
          </li>
          <li>
            <input type="checkbox" aria-label="Sleep 상태 구현 완료" />
            <strong>Sleep 상태 구현</strong>
            <p>Sleep 상태 적용 및 해제 로직</p>
            <span>Medium</span>
            <span>2h 0m</span>
          </li>
          <li>
            <input type="checkbox" aria-label="BattleService 테스트 작성 완료" />
            <strong>BattleService 테스트 작성</strong>
            <p>상태 이상 관련 단위 테스트 추가</p>
            <span>Medium</span>
            <span>1h 30m</span>
          </li>
          <li>
            <input type="checkbox" aria-label="상태 이상 이펙트 연출 완료" />
            <strong>상태 이상 이펙트 연출</strong>
            <p>상태 이상 이펙트 재사용 구조 개선</p>
            <span>Low</span>
            <span>2h 0m</span>
          </li>
        </ul>
      </section>

      <section aria-labelledby="development-time-title">
        <header>
          <div>
            <h2 id="development-time-title">Development Time</h2>
            <p>작업 시간 요약 (이번 주)</p>
          </div>
          <button type="button">View Analytics</button>
        </header>

        <dl>
          <div>
            <dt>총 작업 시간</dt>
            <dd>21h 30m</dd>
            <dd>지난주 대비 +12%</dd>
          </div>
          <div>
            <dt>세션 수</dt>
            <dd>12</dd>
            <dd>지난주 대비 +3</dd>
          </div>
          <div>
            <dt>평균 세션 시간</dt>
            <dd>1h 48m</dd>
            <dd>지난주 대비 -8%</dd>
          </div>
          <div>
            <dt>최근 작업</dt>
            <dd>3일 전</dd>
            <dd>2026-09-30</dd>
          </div>
        </dl>

        <section aria-labelledby="daily-time-title">
          <h3 id="daily-time-title">일별 작업 시간 (이번 주)</h3>
          <ul>
            <li>월요일: 3h 30m</li>
            <li>화요일: 3h 0m</li>
            <li>수요일: 4h 30m</li>
            <li>목요일: 6h 0m</li>
            <li>금요일: 4h 0m</li>
            <li>토요일: 2h 0m</li>
            <li>일요일: 3h 0m</li>
          </ul>
        </section>

        <section aria-labelledby="work-type-title">
          <h3 id="work-type-title">작업 유형 비율</h3>
          <p>총 21h 30m</p>
          <ul>
            <li>코딩: 68% — 14h 36m</li>
            <li>디버깅: 20% — 4h 18m</li>
            <li>리뷰: 12% — 2h 36m</li>
          </ul>
        </section>
      </section>
    </main>
  );
}

export default OverviewPage