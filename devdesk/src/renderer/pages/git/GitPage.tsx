import React from 'react'

function GitPage() {
  return (
    <main>
      <div>
        <section aria-labelledby="repository-status-title">
          <header>
            <h2 id="repository-status-title">Repository Status</h2>
            <span>Clean Working Directory</span>
          </header>

          <p>현재 브랜치: feat/battle-status</p>
          <p>원격 브랜치: origin/feat/battle-status</p>
          <p>Ahead 2</p>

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

        <section aria-labelledby="remote-status-title">
          <header>
            <h2 id="remote-status-title">Remote Status</h2>
            <button type="button">Fetch</button>
          </header>

          <p>
            저장소:{" "}
            <a href="https://github.com/user/ashen-heaven">
              github.com/user/ashen-heaven
            </a>
          </p>
          <p>Local: feat/battle-status</p>
          <p>Remote: origin/feat/battle-status</p>
          <p>Ahead: 2 commits</p>
          <p>Behind: 0 commits</p>
        </section>
      </div>

      <div>
        <div>
          <section aria-labelledby="working-tree-title">
            <header>
              <h2 id="working-tree-title">Working Tree</h2>
              <span>4 files</span>
            </header>

            <label>
              변경 파일 검색
              <input type="search" placeholder="변경 파일 검색..." />
            </label>

            <label>
              파일 상태
              <select defaultValue="all">
                <option value="all">전체</option>
                <option value="modified">Modified</option>
                <option value="added">Added</option>
                <option value="deleted">Deleted</option>
                <option value="untracked">Untracked</option>
              </select>
            </label>

            <ul>
              <li>
                <button type="button" aria-current="true">
                  M — src/battle/BattleService.java
                </button>
              </li>
              <li>
                <button type="button">
                  M — src/skill/SkillEffectData.java
                </button>
              </li>
              <li>
                <button type="button">
                  A — src/status/StatusType.java
                </button>
              </li>
              <li>
                <button type="button">
                  ? — tests/battle/StatusEffectTest.java
                </button>
              </li>
            </ul>
          </section>

          <section aria-labelledby="branches-title">
            <header>
              <h2 id="branches-title">Branches</h2>
              <button type="button">New Branch</button>
            </header>

            <label>
              브랜치 검색
              <input type="search" placeholder="브랜치 검색..." />
            </label>

            <div aria-label="브랜치 종류">
              <button type="button" aria-pressed="true">
                Local (4)
              </button>
              <button type="button" aria-pressed="false">
                Remote (4)
              </button>
            </div>

            <ul>
              <li>
                <button type="button" aria-current="true">
                  feat/battle-status — 현재 브랜치
                </button>
              </li>
              <li>
                <button type="button">main</button>
              </li>
              <li>
                <button type="button">develop</button>
              </li>
              <li>
                <button type="button">feat/skill-engine</button>
              </li>
            </ul>
          </section>
        </div>

        <section aria-labelledby="commit-history-title">
          <header>
            <h2 id="commit-history-title">Commit History</h2>
          </header>

          <label>
            커밋 검색
            <input type="search" placeholder="커밋 메시지 검색..." />
          </label>

          <label>
            브랜치 필터
            <select defaultValue="all">
              <option value="all">전체 브랜치</option>
              <option value="battle-status">feat/battle-status</option>
              <option value="main">main</option>
            </select>
          </label>

          <ol>
            <li>
              <button type="button" aria-current="true">
                <strong>feat: 상태 이상 시스템 구조 구현</strong>
                <span> a3f8c2d · user · 2 hours ago</span>
                <span> · #12 상태 이상 시스템</span>
                <span> · feat/battle-status</span>
                <span> · +84 / -12</span>
              </button>
            </li>
            <li>
              <button type="button">
                <strong>refactor: 스킬 엔진 분리</strong>
                <span> b7e12fa · user · 1 day ago</span>
                <span> · #10 스킬 시스템</span>
                <span> · +41 / -36</span>
              </button>
            </li>
            <li>
              <button type="button">
                <strong>test: 전투 계산 테스트 추가</strong>
                <span> c2d90eb · user · 2 days ago</span>
                <span> · #10 스킬 시스템</span>
                <span> · +92 / -0</span>
              </button>
            </li>
            <li>
              <button type="button">
                <strong>fix: HP/MP 회복 로직 수정</strong>
                <span> e1d4a2c · user · 3 days ago</span>
                <span> · #8 전투 시스템 개선</span>
                <span> · +12 / -8</span>
              </button>
            </li>
            <li>
              <button type="button">
                <strong>docs: 상태 이상 설계 문서 추가</strong>
                <span> d4f2e11 · user · 4 days ago</span>
                <span> · #12 상태 이상 시스템</span>
                <span> · +8 / -2</span>
              </button>
            </li>
          </ol>
        </section>

        <section aria-labelledby="commit-detail-title">
          <header>
            <h2 id="commit-detail-title">Commit Detail</h2>
          </header>

          <article>
            <header>
              <h3>feat: 상태 이상 시스템 구조 구현</h3>
              <p>
                SHA: <code>a3f8c2d</code>{" "}
                <button type="button">Copy SHA</button>
              </p>
            </header>

            <dl>
              <div>
                <dt>작성자</dt>
                <dd>user</dd>
              </div>
              <div>
                <dt>날짜</dt>
                <dd>2026-09-30 14:02</dd>
              </div>
              <div>
                <dt>브랜치</dt>
                <dd>feat/battle-status</dd>
              </div>
              <div>
                <dt>관련 TODO</dt>
                <dd>#12 상태 이상 시스템</dd>
              </div>
            </dl>

            <p>
              SkillEffectData 구조 수정, StatusType 추가, HP/MP recovery 분리
            </p>

            <section aria-labelledby="changed-files-title">
              <h4 id="changed-files-title">3 files changed · +84 / -12</h4>
              <ul>
                <li>M — src/battle/BattleService.java · +48 / -10</li>
                <li>M — src/skill/SkillEffectData.java · +28 / -2</li>
                <li>A — src/status/StatusType.java · +8 / -0</li>
              </ul>
            </section>

            <section aria-labelledby="diff-title">
              <header>
                <h4 id="diff-title">Diff Viewer</h4>
                <div aria-label="Diff 보기 방식">
                  <button type="button" aria-pressed="true">
                    Unified
                  </button>
                  <button type="button" aria-pressed="false">
                    Split
                  </button>
                </div>
              </header>

              <p>
                <code>src/battle/BattleService.java</code>
              </p>

              <pre>
                <code>{`@@ -12,7 +12,12 @@ public class BattleService {
                public void applyStatus(Character target, StatusType type) {
                -   target.addStatus(type);
                +   // 상태 이상 적용 로직 개선
                +   if (type.isRecovery()) {
                +     applyRecovery(target, type);
                +   } else {
                +     target.addStatus(type);
                +   }
                }
                }`}</code>
              </pre>
            </section>
          </article>
        </section>
      </div>
    </main>
  );
}

export default GitPage