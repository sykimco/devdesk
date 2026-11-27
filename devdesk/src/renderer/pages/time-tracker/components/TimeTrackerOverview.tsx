import { useState } from "react";
import styles from "../TimeTrackerPage.module.css";

type Props = {
  goalMinutes: number;
  onGoalChange: (minutes: number) => Promise<void>;
  elapsedMs: number;
  startedAt: number | null;
  isRunning: boolean;
  canTrack: boolean;
  onStart: () => void;
  onPause: () => void;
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
  goalMinutes,
  onGoalChange,
  elapsedMs,
  startedAt,
  isRunning,
  canTrack,
  onStart,
  onPause,
}: Props) {
  const [editingGoal, setEditingGoal] = useState(false);
  const [draftHours, setDraftHours] = useState("4");
  const [draftMinutes, setDraftMinutes] = useState("0");
  const [goalError, setGoalError] = useState("");
  const [savingGoal, setSavingGoal] = useState(false);
  const goalHours = Math.floor(goalMinutes / 60);
  const goalMinute = goalMinutes % 60;
  const goalMs = goalMinutes * 60_000;
  const percent = Math.min(100, Math.round((elapsedMs / goalMs) * 100));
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
        </div>
      </section>
      <section className={styles.goalCard} aria-label="일일 목표">
        <header className={styles.cardHeading}>
          <img src="/icons/time-tracker/target.svg" alt="" />
          <h2>일일 목표</h2>
          <button
            type="button"
            className={styles.goalEdit}
            onClick={() => {
              setDraftHours(String(goalHours));
              setDraftMinutes(String(goalMinute));
              setGoalError("");
              setEditingGoal((value) => !value);
            }}
          >
            <img src="/icons/time-tracker/edit.svg" alt="" />
            목표 설정
          </button>
        </header>
        {editingGoal ? (
          <form
            className={styles.goalForm}
            onSubmit={async (event) => {
              event.preventDefault();
              const hours = Number(draftHours);
              const minutes = Number(draftMinutes);
              if (
                Number.isInteger(hours) &&
                Number.isInteger(minutes) &&
                hours >= 0 &&
                hours <= 24 &&
                minutes >= 0 &&
                minutes < 60 &&
                hours * 60 + minutes > 0 &&
                hours * 60 + minutes <= 24 * 60
              ) {
                setSavingGoal(true);
                setGoalError("");
                try {
                  await onGoalChange(hours * 60 + minutes);
                  setEditingGoal(false);
                } catch (cause) {
                  setGoalError(
                    cause instanceof Error
                      ? cause.message
                      : "목표시간을 저장하지 못했습니다.",
                  );
                } finally {
                  setSavingGoal(false);
                }
              } else {
                setGoalError(
                  "목표시간은 1분부터 24시간까지 설정할 수 있습니다.",
                );
              }
            }}
          >
            <label>
              목표 시간
              <input
                type="number"
                min="0"
                max="24"
                step="1"
                value={draftHours}
                onChange={(event) => setDraftHours(event.target.value)}
                aria-label="목표 시간"
              />
              시간
              <input
                type="number"
                min="0"
                max="59"
                step="1"
                value={draftMinutes}
                onChange={(event) => setDraftMinutes(event.target.value)}
                aria-label="목표 분"
              />
              분
            </label>
            <button type="submit" disabled={savingGoal}>
              {savingGoal ? "저장 중..." : "적용"}
            </button>
          </form>
        ) : (
          <div className={styles.goalNumbers}>
            <strong>
              {goalHours}시간 {String(goalMinute).padStart(2, "0")}분
            </strong>
            <span>
              달성률 <b>{percent}%</b>
            </span>
          </div>
        )}
        {goalError && (
          <p role="alert" className={styles.goalError}>
            {goalError}
          </p>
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
            {Math.floor((elapsedMs % 3_600_000) / 60_000)}m / {goalHours}h{" "}
            {String(goalMinute).padStart(2, "0")}m
          </small>
        </div>
      </section>
    </div>
  );
}

export default TimeTrackerOverview;
