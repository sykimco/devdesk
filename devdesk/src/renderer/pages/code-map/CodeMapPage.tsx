import styles from './CodeMapPage.module.css';

function CodeMapPage() {
  return (
    <main>
      <aside aria-labelledby="code-explorer-title">
        <h2 id="code-explorer-title">Code Explorer</h2>

        <label>
          클래스 및 컴포넌트 검색
          <input type="search" placeholder="클래스, 컴포넌트 검색..." />
        </label>
        <button type="button">필터</button>

        <nav aria-label="코드 유형">
          <button type="button">전체</button>
          <button type="button">Controller</button>
          <button type="button">Service</button>
          <button type="button">Repository</button>
          <button type="button">Component</button>
          <button type="button">기타</button>
        </nav>

        <h3>파일 탐색기</h3>
        <ul>
          <li>
            src
            <ul>
              <li>
                battle
                <ul>
                  <li><button type="button">BattleController — Controller</button></li>
                  <li><button type="button" aria-current="true">BattleService — Service</button></li>
                  <li><button type="button">SkillService — Service</button></li>
                  <li><button type="button">BattleSessionStore — Repository</button></li>
                </ul>
              </li>
              <li>
                skill
                <ul>
                  <li><button type="button">SkillController — Controller</button></li>
                  <li><button type="button">SkillService — Service</button></li>
                  <li><button type="button">SkillRepository — Repository</button></li>
                  <li><button type="button">SkillEffectData — Entity</button></li>
                </ul>
              </li>
              <li><button type="button">character</button></li>
              <li><button type="button">common</button></li>
              <li><button type="button">config</button></li>
            </ul>
          </li>
        </ul>
      </aside>

      <section aria-labelledby="code-map-title">
        <header>
          <h2 id="code-map-title">Code Map</h2>

          <fieldset>
            <legend>연결 범위</legend>
            <button type="button">1단계</button>
            <button type="button">2단계</button>
            <button type="button">3단계</button>
          </fieldset>

          <label>
            <input type="checkbox" defaultChecked />
            외부 라이브러리 숨기기
          </label>

          <label>
            레이아웃
            <select defaultValue="relationship">
              <option value="relationship">관계형</option>
              <option value="hierarchy">계층형</option>
            </select>
          </label>

          <button type="button">전체 화면</button>
        </header>

        <figure>
          <figcaption>BattleService 중심 코드 관계도</figcaption>

          <ul aria-label="코드 요소">
            <li>BattleService — Service, 선택됨</li>
            <li>BattleController — Controller</li>
            <li>BattleConfig — Config</li>
            <li>SkillEffectData — Entity</li>
            <li>DamageCalculator — Component</li>
            <li>BattleResult — DTO</li>
            <li>SkillService — Service</li>
            <li>BattleSessionStore — Repository</li>
          </ul>

          <h3>연결 관계</h3>
          <ul>
            <li>BattleController → BattleService: 사용함</li>
            <li>BattleService → BattleConfig: 참조</li>
            <li>BattleService → SkillEffectData: 타입 참조</li>
            <li>BattleService → DamageCalculator: 사용함</li>
            <li>BattleService → BattleResult: 생성함</li>
            <li>BattleService → SkillService: 사용함</li>
            <li>BattleService → BattleSessionStore: 참조함</li>
          </ul>
        </figure>

        <div aria-label="관계도 확대 및 축소">
          <button type="button">확대</button>
          <button type="button">축소</button>
          <button type="button">화면에 맞추기</button>
        </div>

        <section aria-labelledby="code-legend-title">
          <h3 id="code-legend-title">관계 유형 범례</h3>
          <ul>
            <li>사용함 (Uses)</li>
            <li>참조함 (Used By)</li>
            <li>상속 (Extends)</li>
            <li>구현 (Implements)</li>
            <li>타입 참조 (Type)</li>
          </ul>
        </section>
      </section>

      <aside aria-labelledby="class-info-title">
        <header>
          <h2 id="class-info-title">클래스 정보</h2>
          <span>Service</span>
        </header>

        <h3>BattleService</h3>
        <p>src/main/java/com/ashen/battle/BattleService.java</p>

        <nav aria-label="클래스 정보 보기">
          <button type="button">개요</button>
          <button type="button">의존성</button>
          <button type="button">잠재적 영향</button>
          <button type="button">코드</button>
        </nav>

        <p>
          전투 처리와 관련된 핵심 비즈니스 로직을 담당하는 서비스입니다.
          스킬 엔진, 데미지 계산, 상태 이상 처리, 전투 결과 생성 등의 기능을 제공합니다.
        </p>

        <pre>
          <code>{`@Service
public class BattleService {
    private final SkillService skillService;
    private final BattleSessionStore store;
    // ...
}`}</code>
        </pre>

        <section aria-labelledby="class-metadata-title">
          <h4 id="class-metadata-title">주요 정보</h4>
          <dl>
            <div><dt>유형</dt><dd>Service</dd></div>
            <div><dt>패키지</dt><dd>com.ashen.battle</dd></div>
            <div>
              <dt>파일 경로</dt>
              <dd>src/main/java/com/ashen/battle</dd>
            </div>
            <div><dt>라인 수</dt><dd>482</dd></div>
            <div><dt>마지막 수정</dt><dd>2024-09-28 14:23</dd></div>
          </dl>
          <button type="button">IDE에서 열기</button>
        </section>

        <section aria-labelledby="dependencies-title">
          <header>
            <h4 id="dependencies-title">직접 의존성 (6)</h4>
            <button type="button">전체 보기</button>
          </header>
          <ul>
            <li>SkillService — Service</li>
            <li>BattleSessionStore — Repository</li>
            <li>SkillEffectData — Entity</li>
            <li>BattleResult — DTO</li>
            <li>DamageCalculator — Component</li>
            <li>BattleConfig — Config</li>
          </ul>
        </section>
      </aside>
    </main>
  );
}

export default CodeMapPage;
