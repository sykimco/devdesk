import type { Session } from "../../../shared/types/models";
import styles from "../SessionsPage.module.css";

type Props = {
  sessions: Session[];
  query: string;
  onQueryChange: (query: string) => void;
};

function SessionHistory({ sessions, query, onQueryChange }: Props) {
  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        <h2>
          <img
            className={styles.blueIcon}
            src="/icons/sessions/list.svg"
            alt=""
          />{" "}
          세션 기록
        </h2>
        <button
          className={styles.primaryButton}
          type="button"
          disabled
          title="수동 기록은 아직 연결되지 않았습니다."
        >
          ＋ 수동 기록 추가
        </button>
      </header>
      <div className={styles.historyFilters}>
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="⌕  세션 제목이나 태그를 검색하세요..."
          aria-label="세션 검색"
        />
        <select aria-label="작업 유형" defaultValue="all">
          <option value="all">전체 작업 유형</option>
        </select>
        <select aria-label="정렬" defaultValue="recent">
          <option value="recent">최신순</option>
        </select>
      </div>
      <div className={styles.historyList}>
        {sessions.map((session, index) => (
          <article className={styles.historyRow} key={session.id}>
            <span
              className={styles.historyDot}
              style={{
                backgroundColor: index % 2 === 0 ? "#4f89ff" : "#4ddb97",
              }}
            />
            <div className={styles.historyTitle}>
              <strong>{session.nextTask || session.summary}</strong>
              <small>{session.summary}</small>
            </div>
            <span className={styles.typeBadge}>개발</span>
            <span className={styles.historyTags}>
              #{session.branch.split("/").pop()}
            </span>
            <span className={styles.historyTime}>{session.startedAt}</span>
            <strong className={styles.historyDuration}>
              {session.duration}
            </strong>
          </article>
        ))}
        {sessions.length === 0 && (
          <p className={styles.empty}>표시할 세션이 없습니다.</p>
        )}
      </div>
    </section>
  );
}

export default SessionHistory;
