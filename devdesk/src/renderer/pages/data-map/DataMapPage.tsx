import React from 'react'

function DataMapPage() {
  return (
    <main>
      <header>
        <h2>Data Map</h2>
        <p>프로젝트의 JSON 데이터 구조와 참조 관계를 분석합니다.</p>
        <button type="button">JSON 분석하기</button>
        <button type="button">관계 설정</button>
        <button type="button">분석 설정</button>
      </header>

      <div>
        <aside aria-labelledby="data-explorer-title">
          <h3 id="data-explorer-title">Data Explorer</h3>

          <label>
            파일 또는 데이터 검색
            <input type="search" placeholder="파일 또는 데이터 검색..." />
          </label>
          <button type="button">필터</button>

          <nav aria-label="데이터 유형">
            <button type="button">전체</button>
            <button type="button">몬스터</button>
            <button type="button">스킬</button>
            <button type="button">아이템</button>
            <button type="button">맵</button>
            <button type="button">기타</button>
          </nav>

          <h4>파일 탐색기</h4>
          <ul>
            <li>
              assets
              <ul>
                <li>
                  data
                  <ul>
                    <li>
                      <button type="button" aria-current="true">
                        monsters.json — 124
                      </button>
                    </li>
                    <li><button type="button">skills.json — 98</button></li>
                    <li><button type="button">items.json — 256</button></li>
                    <li><button type="button">maps.json — 34</button></li>
                    <li><button type="button">npcs.json — 42</button></li>
                    <li><button type="button">quests.json — 87</button></li>
                    <li><button type="button">drops.json — 312</button></li>
                  </ul>
                </li>
              </ul>
            </li>
            <li><button type="button">config</button></li>
            <li><button type="button">localization</button></li>
            <li><button type="button">scripts</button></li>
          </ul>
        </aside>

        <section aria-labelledby="data-graph-title">
          <header>
            <h3 id="data-graph-title">데이터 관계도</h3>

            <nav aria-label="관계도 보기">
              <button type="button">데이터 관계도</button>
              <button type="button">데이터 구조</button>
            </nav>

            <fieldset>
              <legend>연결 범위</legend>
              <button type="button">1단계</button>
              <button type="button">2단계</button>
              <button type="button">3단계</button>
            </fieldset>

            <button type="button">전체 화면</button>
          </header>

          <figure>
            <figcaption>monsters.json 중심 데이터 관계도</figcaption>

            <ul aria-label="데이터 파일">
              <li>monsters.json — 몬스터 124개, 선택됨</li>
              <li>items.json — 아이템 256개</li>
              <li>skills.json — 스킬 98개</li>
              <li>maps.json — 맵 34개</li>
              <li>npcs.json — NPC 42개</li>
            </ul>

            <h4>참조 관계</h4>
            <ul>
              <li>monsters.json → items.json: dropItemIds 참조</li>
              <li>monsters.json → skills.json: skillIds 참조</li>
              <li>monsters.json → maps.json: mapId 참조</li>
              <li>monsters.json → npcs.json: spawnGroupId 참조</li>
            </ul>
          </figure>

          <div aria-label="관계도 확대 및 축소">
            <button type="button">확대</button>
            <button type="button">축소</button>
            <button type="button">화면에 맞추기</button>
          </div>

          <section aria-labelledby="data-legend-title">
            <h4 id="data-legend-title">관계 유형 범례</h4>
            <ul>
              <li>참조 (References)</li>
              <li>포함 (Contains)</li>
              <li>설명 (Describes)</li>
              <li>구현 (Implements)</li>
            </ul>
          </section>
        </section>

        <aside aria-labelledby="json-info-title">
          <header>
            <h3 id="json-info-title">JSON 정보</h3>
            <span>JSON</span>
          </header>

          <h4>monsters.json</h4>
          <p>assets/data/monsters.json</p>

          <dl>
            <div><dt>데이터 수 (행)</dt><dd>124</dd></div>
            <div><dt>참조 파일 수</dt><dd>4</dd></div>
            <div><dt>깨진 참조 수</dt><dd>0</dd></div>
            <div><dt>마지막 수정</dt><dd>2024-09-28 14:23</dd></div>
          </dl>

          <nav aria-label="JSON 정보 보기">
            <button type="button">구조</button>
            <button type="button">참조 관계</button>
            <button type="button">데이터 미리보기</button>
            <button type="button">원본</button>
          </nav>

          <section aria-labelledby="json-structure-title">
            <h5 id="json-structure-title">monsters.json 구조</h5>

            <ul>
              <li>
                monsters — Array (124)
                <ul>
                  <li>
                    [0] — Object
                    <ul>
                      <li>id: number</li>
                      <li>name: string</li>
                      <li>description: string</li>
                      <li>level: number</li>
                      <li>hp: number</li>
                      <li>attack: number</li>
                      <li>defense: number</li>
                      <li>skillIds: number[]</li>
                      <li>dropItemIds: number[]</li>
                      <li>mapId: number</li>
                      <li>spawnGroupId: number</li>
                    </ul>
                  </li>
                  <li>[1] — Object</li>
                  <li>[2] — Object</li>
                  <li>[3] — Object</li>
                  <li>[4] — Object</li>
                  <li>그 외 120개 항목</li>
                </ul>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </main>
  );
}

export default DataMapPage