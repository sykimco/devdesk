import type { Session } from "../../../shared/types/models";
import styles from "../TimeTrackerPage.module.css";

type Props = {
  sessions: Session[];
  selectedDate: string;
  canStart: boolean;
  onStart: () => void;
};

function TimeTrackerHistory({
  sessions,
  selectedDate,
  canStart,
  onStart,
}: Props) {
  const date = new Date(`${selectedDate}T00:00:00`);
  const dateLabel = `${date.getMonth() + 1}월 ${date.getDate()}일 (${["일", "월", "화", "수", "목", "금", "토"][date.getDay()]})`;

  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        <h2>
          <img
            className={styles.blueIcon}
            src="/icons/time-tracker/list.svg"
            alt=""
          />
          작업 기록
        </h2>
      </header>
      <div className={styles.historyHeading}>
        <h3>{dateLabel}</h3>
        <span>{sessions.length}개 기록</span>
      </div>
      {sessions.length === 0 ? (
        <div className={styles.historyEmpty}>
          <strong>기록된 작업이 없습니다.</strong>
          <p>지금 시간 추적을 시작하고 작업 시간을 기록해보세요.</p>
          {canStart && (
            <button
              type="button"
              className={styles.primaryButton}
              onClick={onStart}
            >
              ▶ &nbsp; 추적 시작
            </button>
          )}
        </div>
      ) : (
        <div className={styles.historyList}>
          {sessions.map((session) => (
            <article className={styles.historyEntry} key={session.id}>
              <div>
                <strong>{session.nextTask || session.summary}</strong>
                <p>{session.summary}</p>
              </div>
              <span>{session.duration}</span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default TimeTrackerHistory;
