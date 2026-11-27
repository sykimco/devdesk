import { useState } from "react";
import styles from "../TimeTrackerPage.module.css";

type Props = {
  elapsedMs: number;
  startedAt: number | null;
  isRunning: boolean;
  canTrack: boolean;
  onStart: () => void;
  onPause: () => void;
  onStop: () => void;
};

function clockTime(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1000);
  return [
    Math.floor(seconds / 3600),
    Math.floor((seconds % 3600) / 60),
    seconds % 60,
  ]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

function TimeTrackerOverview({
  elapsedMs,
  startedAt,
  isRunning,
  canTrack,
  onStart,
  onPause,
  onStop,
}: Props) {
  const [goalHours, setGoalHours] = useState(4);
  const [editingGoal, setEditingGoal] = useState(false);
  const [draftGoal, setDraftGoal] = useState("4");
  const percent = Math.min(
    100,
    Math.round((elapsedMs / (goalHours * 3_600_000)) * 100),
  );
  const startTime =
    startedAt == null
      ? "—"
      : new Intl.DateTimeFormat("ko-KR", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(startedAt);

  return (
    <div className={styles.overviewGrid}>
      <section className={styles.timerCard} aria-label="오늘 작업 시간">
        <header className={styles.cardHeading}>
          <img src="/icons/time-tracker/timer.svg" alt="" />
          <h2>오늘 작업 시간</h2>
          <span
            className={isRunning ? styles.runningBadge : styles.pausedBadge}
          >
            <i />
            {isRunning ? "작업 중" : "일시정지"}
          </span>
        </header>
        <div className={styles.timerBody}>
          <strong className={styles.timerDigits}>{clockTime(elapsedMs)}</strong>
          <dl className={styles.timerFacts}>
            <div>
              <dt>시작 시간</dt>
              <dd>{startTime}</dd>
            </div>
            <div>
              <dt>경과 시간</dt>
              <dd>{clockTime(elapsedMs)}</dd>
            </div>
          </dl>
        </div>
        <div className={styles.timerActions}>
          <button
            type="button"
            onClick={isRunning ? onPause : onStart}
            disabled={!canTrack}
          >
            <img
              src={
                isRunning
                  ? "/icons/time-tracker/pause.svg"
                  : "/icons/time-tracker/play.svg"
              }
              alt=""
            />
            {isRunning ? "일시정지" : "작업 시작"}
          </button>
          <button
            type="button"
            className={styles.stopButton}
            onClick={onStop}
            disabled={!isRunning}
          >
            <img src="/icons/time-tracker/stop.svg" alt="" />
            작업 종료
          </button>
        </div>
      </section>
      <section className={styles.goalCard} aria-label="일일 목표">
        <header className={styles.cardHeading}>
          <img src="/icons/time-tracker/target.svg" alt="" />
          <h2>일일 목표</h2>
          <button
            type="button"
            className={styles.goalEdit}
            onClick={() => setEditingGoal((value) => !value)}
          >
            <img src="/icons/time-tracker/edit.svg" alt="" />
            목표 설정
          </button>
        </header>
        {editingGoal ? (
          <form
            className={styles.goalForm}
            onSubmit={(event) => {
              event.preventDefault();
              const nextGoal = Number(draftGoal);
              if (Number.isFinite(nextGoal) && nextGoal > 0 && nextGoal <= 24) {
                setGoalHours(nextGoal);
                setEditingGoal(false);
              }
            }}
          >
            <label>
              목표 시간{" "}
              <input
                type="number"
                min="0.5"
                max="24"
                step="0.5"
                value={draftGoal}
                onChange={(event) => setDraftGoal(event.target.value)}
              />
              시간
            </label>
            <button type="submit">적용</button>
          </form>
        ) : (
          <div className={styles.goalNumbers}>
            <strong>{goalHours}시간 00분</strong>
            <span>
              달성률 <b>{percent}%</b>
            </span>
          </div>
        )}
        <div className={styles.goalProgress}>
          <div
            role="progressbar"
            aria-label="일일 목표 달성률"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${percent}%` }} />
          </div>
          <small>
            {Math.floor(elapsedMs / 3_600_000)}h{" "}
            {Math.floor((elapsedMs % 3_600_000) / 60_000)}m / {goalHours}h
          </small>
        </div>
      </section>
    </div>
  );
}

export default TimeTrackerOverview;
