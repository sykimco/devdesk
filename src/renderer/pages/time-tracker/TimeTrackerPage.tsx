import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import { getLocalDateKey } from "../../features/time-tracker/timeTracker";
import { useTimeTracker } from "../../features/time-tracker/useTimeTracker";
import type { DailyWorkTime } from "../../shared/types/timeTracker";
import { ActivityCalendar } from "../../shared/components/ActivityCalendar/ActivityCalendar";
import { Icon } from "../../shared/components/ui";
import { formatDuration } from "../../shared/utils/formatDuration";
import {
  mergeDailyTimes,
  calculateTimeStats,
} from "../../features/time-tracker/timeTrackerStats";
import styles from "./TimeTrackerPage.module.css";

type Props = { projectId?: string; showTimerControl?: boolean };

/** 타이머는 시:분:초로 보여준다. 초가 움직여야 돌고 있다는 게 보인다. */
function clockTime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

function TimeTrackerPage({ projectId, showTimerControl = true }: Props) {
  const { id } = useParams<{ id: string }>();
  const currentProjectId = projectId ?? id;
  const tracker = useTimeTracker(currentProjectId);
  const blockingProject = useSelector((state: RootState) =>
    state.projects.items.find((item) => item.id === tracker.blockedByProjectId),
  );
  const [days, setDays] = useState<DailyWorkTime[]>([]);
  const [daysProjectId, setDaysProjectId] = useState<string | undefined>();
  const latestProjectId = useRef(currentProjectId);
  latestProjectId.current = currentProjectId;
  const [selectedDate, setSelectedDate] = useState(() =>
    getLocalDateKey(Date.now()),
  );
  const [listError, setListError] = useState("");

  const [goalMinutes, setGoalMinutes] = useState(240);
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalHours, setGoalHours] = useState("4");
  const [goalRest, setGoalRest] = useState("0");
  const [goalError, setGoalError] = useState("");

  const loadDays = useCallback(async () => {
    if (!currentProjectId) {
      setDays([]);
      return;
    }
    try {
      const result = await window.devdesk.timeTracker.list(currentProjectId);
      if (latestProjectId.current === currentProjectId) {
        setDays(result);
        setDaysProjectId(currentProjectId);
        setListError("");
      }
    } catch (cause) {
      setListError(
        cause instanceof Error
          ? cause.message
          : "작업 기록을 불러오지 못했습니다.",
      );
    }
  }, [currentProjectId]);

  useEffect(() => {
    void loadDays();
    const interval = window.setInterval(() => void loadDays(), 60_000);
    return () => window.clearInterval(interval);
  }, [loadDays]);

  useEffect(() => {
    window.devdesk.settings
      .getDailyGoal()
      .then(setGoalMinutes)
      .catch(() => setGoalMinutes(240));
  }, []);

  useEffect(() => {
    if (editingGoal) {
      setGoalHours(String(Math.floor(goalMinutes / 60)));
      setGoalRest(String(goalMinutes % 60));
      setGoalError("");
    }
  }, [editingGoal, goalMinutes]);

  if (!currentProjectId) {
    return (
      <main className={styles.page}>
        <p className={styles.notice}>
          작업 시간을 보려면 프로젝트를 선택하세요.{" "}
          <Link to="/">대시보드로 이동</Link>
        </p>
      </main>
    );
  }

  const today = getLocalDateKey(Date.now());
  const projectDays = daysProjectId === currentProjectId ? days : [];
  const shownDays = mergeDailyTimes(projectDays, tracker.snapshot, today);
  const { weekSeconds, monthSeconds, totalSeconds, averageSeconds } =
    calculateTimeStats(shownDays);

  const todaySeconds = tracker.snapshot?.totalSeconds ?? 0;
  const goalSeconds = goalMinutes * 60;
  const percent =
    goalSeconds > 0
      ? Math.min(100, Math.round((todaySeconds / goalSeconds) * 100))
      : 0;
  const isRunning = tracker.snapshot?.isRunning ?? false;
  const startBlocked = !isRunning && tracker.blockedByProjectId !== null;

  const selected = shownDays.find((day) => day.workDate === selectedDate);

  const pause = async () => {
    await tracker.pause();
    await loadDays();
  };

  const saveGoal = async () => {
    const hours = Number(goalHours);
    const rest = Number(goalRest);
    const next = hours * 60 + rest;
    if (
      !Number.isInteger(hours) ||
      !Number.isInteger(rest) ||
      hours < 0 ||
      rest < 0 ||
      rest > 59 ||
      next < 1 ||
      next > 1440
    ) {
      setGoalError("1분에서 24시간 사이로 입력하세요.");
      return;
    }
    await window.devdesk.settings.setDailyGoal(next);
    setGoalMinutes(next);
    setEditingGoal(false);
  };

  return (
    <main className={styles.page}>
      {(tracker.error || listError) && (
        <p role="alert" className={styles.error}>
          {tracker.error || listError}
        </p>
      )}

      <section className={styles.timerRow}>
        <div className={styles.timerMain}>
          <div className={styles.timerHead}>
            <span className={styles.label}>Today</span>
            <div className={styles.goal}>
              <span className={styles.goalText}>
                목표 {formatDuration(goalSeconds)}
              </span>
              <button
                type="button"
                className={styles.editButton}
                aria-label="하루 목표 수정"
                aria-pressed={editingGoal}
                onClick={() => setEditingGoal((value) => !value)}
              >
                <Icon name="pencil" size={12} />
              </button>
            </div>
          </div>

          {editingGoal ? (
            <div className={styles.goalEdit}>
              <input
                type="number"
                min={0}
                max={24}
                aria-label="목표 시간"
                className={styles.goalInput}
                value={goalHours}
                onChange={(event) => setGoalHours(event.target.value)}
              />
              <span className={styles.unit}>시간</span>
              <input
                type="number"
                min={0}
                max={59}
                aria-label="목표 분"
                className={styles.goalInput}
                value={goalRest}
                onChange={(event) => setGoalRest(event.target.value)}
              />
              <span className={styles.unit}>분</span>
              <button
                type="button"
                className={styles.ghostButton}
                onClick={() => setEditingGoal(false)}
              >
                취소
              </button>
              <button
                type="button"
                className={styles.primaryButton}
                onClick={() => void saveGoal()}
              >
                저장
              </button>
              {goalError && <p className={styles.goalError}>{goalError}</p>}
            </div>
          ) : (
            <>
              <div className={styles.timerLine}>
                <span className={styles.digits}>{clockTime(todaySeconds)}</span>
                <span className={styles.percent}>{percent}%</span>
              </div>
              <div className={styles.track}>
                <div className={styles.fill} style={{ width: `${percent}%` }} />
              </div>
              <p className={styles.startedAt}>
                {isRunning
                  ? tracker.snapshot?.startedAt
                    ? `${new Date(tracker.snapshot.startedAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })} 시작`
                    : "측정 중"
                  : startBlocked
                    ? `${blockingProject?.name ?? "다른 프로젝트"} 측정 중이라 시작할 수 없어요`
                    : "멈춰 있음"}
              </p>
            </>
          )}
        </div>

        {showTimerControl && (
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => (isRunning ? void pause() : void tracker.start())}
            disabled={startBlocked}
            title={
              startBlocked
                ? `${blockingProject?.name ?? "다른 프로젝트"} 을(를) 측정하고 있어요. 먼저 멈춰 주세요.`
                : undefined
            }
          >
            <Icon name={isRunning ? "pause" : "play"} size={13} />
          </button>
        )}
      </section>

      <section className={styles.statRow}>
        <div>
          <p className={styles.label}>This week</p>
          <p className={styles.statValue}>{formatDuration(weekSeconds)}</p>
        </div>
        <div>
          <p className={styles.label}>This month</p>
          <p className={styles.statValue}>{formatDuration(monthSeconds)}</p>
        </div>
        <div>
          <p className={styles.label}>Total</p>
          <p className={styles.statValue}>{formatDuration(totalSeconds)}</p>
        </div>
        <div>
          <p className={styles.label}>Daily avg</p>
          <p className={styles.statValue}>{formatDuration(averageSeconds)}</p>
          <p className={styles.statSub}>작업한 날 기준</p>
        </div>
      </section>

      <section className={styles.calendarBlock}>
        <p className={styles.label}>{today.slice(0, 7)}</p>
        <ActivityCalendar
          month={today.slice(0, 7)}
          days={shownDays}
          todayKey={today}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />
        <div className={styles.selectedRow}>
          <span className={styles.selectedDate}>{selectedDate}</span>
          <span className={styles.selectedValue}>
            {formatDuration(selected?.totalSeconds ?? 0)}
          </span>
        </div>
      </section>
    </main>
  );
}

export default TimeTrackerPage;
