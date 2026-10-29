import { useState } from "react";
import { useParams } from "react-router-dom";
import { SESSIONS } from "../../shared/data/mockData";
import SessionCharts from "./components/SessionCharts";
import SessionHistory from "./components/SessionHistory";
import SessionCalendar from "./components/SessionCalendar";
import styles from "./SessionsPage.module.css";

type Props = { projectId?: string };

function SessionsPage({ projectId }: Props) {
  const { id } = useParams<{ id: string }>();
  const currentProjectId = projectId ?? id;
  const [period, setPeriod] = useState<"week" | "month" | "all">("week");
  const [query, setQuery] = useState("");
  const sessions = currentProjectId
    ? SESSIONS.filter((session) => session.projectId === currentProjectId)
    : SESSIONS;
  const visibleSessions = sessions.filter((session) =>
    [session.summary, session.projectName, session.branch].some((value) =>
      value.toLowerCase().includes(query.toLowerCase()),
    ),
  );

  return (
    <main className={styles.page}>
      <div className={styles.stats}>
        <article className={styles.statCard}>
          <img
            className={styles.statIcon}
            src="/icons/sessions/clock.svg"
            alt=""
          />
          <div>
            <h2>총 작업 시간</h2>
            <strong>21h 30m</strong>
            <p>
              <em>▲ 12%</em> vs. last week
            </p>
          </div>
        </article>
        <article className={styles.statCard}>
          <img
            className={styles.statIcon}
            src="/icons/sessions/calendar.svg"
            alt=""
          />
          <div>
            <h2>이번 주 작업 시간</h2>
            <strong>9h 20m</strong>
            <p>
              <em>▲ 28%</em> vs. 지난주
            </p>
          </div>
        </article>
        <article className={styles.statCard}>
          <img
            className={styles.statIcon}
            src="/icons/sessions/timer.svg"
            alt=""
          />
          <div>
            <h2>오늘 작업 시간</h2>
            <strong>2h 45m</strong>
            <p>목표 4h 0m (69%)</p>
            <div className={styles.goalTrack}>
              <span />
            </div>
          </div>
        </article>
        <article className={styles.statCard}>
          <img
            className={styles.statIcon}
            src="/icons/sessions/bars.svg"
            alt=""
          />
          <div>
            <h2>평균 세션 시간</h2>
            <strong>1h 48m</strong>
            <p>
              <em>▲ 6%</em> vs. last week
            </p>
          </div>
        </article>
      </div>
      <SessionCharts period={period} onPeriodChange={setPeriod} />
      <div className={styles.lowerGrid}>
        <SessionHistory
          sessions={visibleSessions}
          query={query}
          onQueryChange={setQuery}
        />
        <SessionCalendar sessions={sessions} />
      </div>
    </main>
  );
}

export default SessionsPage;
