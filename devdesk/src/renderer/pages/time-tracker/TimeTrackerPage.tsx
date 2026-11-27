import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../app/store";
import { fetchProjects } from "../../features/projects/projectSlice";
import { getLocalDateKey } from "../../features/time-tracker/timeTracker";
import { useTimeTracker } from "../../features/time-tracker/useTimeTracker";
import type { DailyWorkTime } from "../../shared/types/timeTracker";
import TimeTrackerCalendar from "./components/TimeTrackerCalendar";
import TimeTrackerHistory from "./components/TimeTrackerHistory";
import TimeTrackerOverview from "./components/TimeTrackerOverview";
import TimeTrackerTrend from "./components/TimeTrackerTrend";
import styles from "./TimeTrackerPage.module.css";
import {
  mergeDailyTimes,
  calculateTimeStats,
} from "../../features/time-tracker/timeTrackerStats";

type Props = { projectId?: string };

function formatHours(seconds: number): string {
  return `${Math.floor(seconds / 3600)}h ${String(Math.floor((seconds % 3600) / 60)).padStart(2, "0")}m`;
}

function TimeTrackerPage({ projectId }: Props) {
  const { id } = useParams<{ id: string }>();
  const currentProjectId = projectId ?? id;
  const dispatch = useDispatch<AppDispatch>();
  const project = useSelector((state: RootState) =>
    state.projects.items.find((item) => item.id === currentProjectId),
  );
  const tracker = useTimeTracker(currentProjectId);
  const [days, setDays] = useState<DailyWorkTime[]>([]);
  const [daysProjectId, setDaysProjectId] = useState<string | undefined>();
  const latestProjectId = useRef(currentProjectId);
  latestProjectId.current = currentProjectId;
  const [selectedDate, setSelectedDate] = useState(() =>
    getLocalDateKey(Date.now()),
  );
  const [listError, setListError] = useState("");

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

  if (!currentProjectId) {
    return (
      <main className={styles.page}>
        <p>
          작업 시간을 보려면 프로젝트를 선택하세요.{" "}
          <Link to="/projects">프로젝트 목록으로 이동</Link>
        </p>
      </main>
    );
  }

  
  const today = getLocalDateKey(Date.now());

  const projectDays =
    daysProjectId === currentProjectId ? days : [];

  // DB 기록과 오늘의 실시간 작업 시간 합치기
  const shownDays = mergeDailyTimes(
    projectDays,
    tracker.snapshot,
    today,
  );

  // 통계 계산
  const {
    weekSeconds,
    monthSeconds,
    totalSeconds,
    averageSeconds,
  } = calculateTimeStats(shownDays);


  const pause = async () => {
    await tracker.pause();
    await loadDays();
  };

  return (
    <main className={styles.page}>
      {(tracker.error || listError) && (
        <p role="alert" className={styles.trackerError}>
          {tracker.error || listError}
        </p>
      )}
      <TimeTrackerOverview
        goalMinutes={project?.dailyGoalMinutes ?? 240}
        onGoalChange={async (minutes) => {
          await window.devdesk.projects.setDailyGoal(currentProjectId, minutes);
          await dispatch(fetchProjects()).unwrap();
        }}
        elapsedMs={(tracker.snapshot?.totalSeconds ?? 0) * 1000}
        startedAt={tracker.snapshot?.startedAt ?? null}
        isRunning={tracker.snapshot?.isRunning ?? false}
        canTrack={Boolean(currentProjectId)}
        onStart={() => void tracker.start()}
        onPause={() => void pause()}
      />
      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <img src="/icons/time-tracker/calendar.svg" alt="" />
          <div>
            <h2>이번 주 작업 시간</h2>
            <strong>{formatHours(weekSeconds)}</strong>
          </div>
        </div>
        <div className={styles.summaryCard}>
          <img src="/icons/time-tracker/layers.svg" alt="" />
          <div>
            <h2>이번 달 작업 시간</h2>
            <strong>{formatHours(monthSeconds)}</strong>
          </div>
        </div>
        <div className={styles.summaryCard}>
          <img src="/icons/time-tracker/bars.svg" alt="" />
          <div>
            <h2>누적 작업 시간</h2>
            <strong>{formatHours(totalSeconds)}</strong>
          </div>
        </div>
        <div className={styles.summaryCard}>
          <img src="/icons/time-tracker/target.svg" alt="" />
          <div>
            <h2>작업일 평균 시간</h2>
            <strong>{formatHours(averageSeconds)}</strong>
          </div>
        </div>
      </div>
      <div className={styles.bottomGrid}>
        <TimeTrackerTrend days={shownDays} />
        <TimeTrackerHistory
          days={shownDays}
          selectedDate={selectedDate}
          canStart={Boolean(currentProjectId) && !tracker.snapshot?.isRunning}
          onStart={() => void tracker.start()}
        />
        <TimeTrackerCalendar
          days={shownDays}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />
      </div>
    </main>
  );
}

export default TimeTrackerPage;
