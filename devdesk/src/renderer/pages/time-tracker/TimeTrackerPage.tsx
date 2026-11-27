import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import type { AppDispatch, RootState } from "../../app/store";
import {
  getLocalDateKey,
  getTodayElapsedMs,
} from "../../features/time-tracker/timeTracker";
import {
  pauseTracking,
  startTracking,
} from "../../features/time-tracker/timeTrackerSlice";
import { SESSIONS } from "../../shared/data/mockData";
import TimeTrackerCalendar from "./components/TimeTrackerCalendar";
import TimeTrackerHistory from "./components/TimeTrackerHistory";
import TimeTrackerOverview from "./components/TimeTrackerOverview";
import TimeTrackerTrend from "./components/TimeTrackerTrend";
import styles from "./TimeTrackerPage.module.css";

type Props = { projectId?: string };

function TimeTrackerPage({ projectId }: Props) {
  const { id } = useParams<{ id: string }>();
  const currentProjectId = projectId ?? id;
  const dispatch = useDispatch<AppDispatch>();
  const timer = useSelector(
    (state: RootState) => state.timeTrackers.byProject[currentProjectId ?? ""],
  );
  const [now, setNow] = useState(() => Date.now());
  const [selectedDate, setSelectedDate] = useState(() =>
    getLocalDateKey(Date.now()),
  );

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const elapsedMs = getTodayElapsedMs(timer, now);
  const isRunning = timer?.startedAt != null;
  const sessions = currentProjectId
    ? SESSIONS.filter((session) => session.projectId === currentProjectId)
    : SESSIONS;
  const selectedSessions = sessions.filter((session) =>
    session.startedAt.startsWith(selectedDate),
  );
  const start = () => {
    if (currentProjectId)
      dispatch(startTracking({ projectId: currentProjectId, now: Date.now() }));
  };
  const pause = () => {
    if (currentProjectId)
      dispatch(pauseTracking({ projectId: currentProjectId, now: Date.now() }));
  };

  return (
    <main className={styles.page}>
      <TimeTrackerOverview
        elapsedMs={elapsedMs}
        startedAt={timer?.startedAt ?? null}
        isRunning={isRunning}
        canTrack={Boolean(currentProjectId)}
        onStart={start}
        onPause={pause}
        onStop={pause}
      />
      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <img src="/icons/time-tracker/calendar.svg" alt="" />
          <div>
            <h2>이번 주 작업 시간</h2>
            <strong>18h 40m</strong>
            <p>
              <em>▲ +12%</em> vs. 지난주
            </p>
          </div>
        </div>
        <div className={styles.summaryCard}>
          <img src="/icons/time-tracker/layers.svg" alt="" />
          <div>
            <h2>이번 달 작업 시간</h2>
            <strong>62h 15m</strong>
            <p>
              <em>▲ +28%</em> vs. 지난달
            </p>
          </div>
        </div>
        <div className={styles.summaryCard}>
          <img src="/icons/time-tracker/bars.svg" alt="" />
          <div>
            <h2>누적 작업 시간</h2>
            <strong>124h 20m</strong>
          </div>
        </div>
        <div className={styles.summaryCard}>
          <img src="/icons/time-tracker/target.svg" alt="" />
          <div>
            <h2>일일 평균 작업 시간</h2>
            <strong>2h 47m</strong>
          </div>
        </div>
      </div>
      <div className={styles.bottomGrid}>
        <TimeTrackerTrend />
        <TimeTrackerHistory
          sessions={selectedSessions}
          selectedDate={selectedDate}
          canStart={Boolean(currentProjectId) && !isRunning}
          onStart={start}
        />
        <TimeTrackerCalendar
          sessions={sessions}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />
      </div>
    </main>
  );
}

export default TimeTrackerPage;
