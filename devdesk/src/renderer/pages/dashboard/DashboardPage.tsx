import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./DashboardPage.module.css";
import type {
  ProjectRecord,
  TodoRecord,
} from "../../../main/database/projectRepository";
import type { DailyWorkTime } from "../../shared/types/timeTracker";
import type { GitDashboard } from "../../shared/types/git";
import { EmptyState, Icon } from "../../shared/components/ui";
import ProjectProgressSection from "./components/ProjectProgressSection";
import OpenTodosSection from "./components/OpenTodosSection";
import TodayCard from "./components/TodayCard";
import MonthSection from "./components/MonthSection";
import {
  activeDayCount,
  dailyTotals,
  projectTotals,
  recentDateKeys,
  toDateKey,
  type WorkEntry,
} from "./utils/monthStats";

const MAX_PINNED = 3;
const RECENT_DAYS = 28;

type DashboardData = {
  projects: ProjectRecord[];
  todos: TodoRecord[];
  workEntries: WorkEntry[];
};

const EMPTY_DATA: DashboardData = { projects: [], todos: [], workEntries: [] };

async function loadDashboardData(): Promise<DashboardData> {
  const projects = await window.devdesk.projects.list();
  const perProject = await Promise.all(
    projects.map(async (project) => {
      const [todos, workTimes] = await Promise.all([
        window.devdesk.todos.list(project.id),
        window.devdesk.timeTracker.list(project.id),
      ]);
      return { project, todos, workTimes };
    }),
  );

  return {
    projects,
    todos: perProject.flatMap((item) => item.todos),
    workEntries: perProject.flatMap(({ project, workTimes }) =>
      workTimes.map((work: DailyWorkTime) => ({
        projectId: project.id,
        projectName: project.name,
        workDate: work.workDate,
        totalSeconds: work.totalSeconds,
      })),
    ),
  };
}

function DashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [git, setGit] = useState<GitDashboard | null>(null);
  const [trackingProjectId, setTrackingProjectId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadDashboardData(), window.devdesk.timeTracker.active()])
      .then(([loaded, active]) => {
        if (cancelled) return;
        setData(loaded);
        setTrackingProjectId(active?.isRunning ? active.projectId : null);
        setLoadError(null);
      })
      .catch(() => {
        if (!cancelled) setLoadError("프로젝트 정보를 불러오지 못했습니다.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 고정한 프로젝트만, 고정한 순서대로 최대 3개.
  const pinnedProjects = useMemo(
    () =>
      data.projects
        .filter((project) => project.pinnedAt)
        .sort((left, right) =>
          (left.pinnedAt ?? "").localeCompare(right.pinnedAt ?? ""),
        )
        .slice(0, MAX_PINNED),
    [data.projects],
  );

  const pinnedIds = useMemo(
    () => new Set(pinnedProjects.map((project) => project.id)),
    [pinnedProjects],
  );

  const pinnedEntries = useMemo(
    () => data.workEntries.filter((entry) => pinnedIds.has(entry.projectId)),
    [data.workEntries, pinnedIds],
  );

  const openTodos = useMemo(
    () =>
      data.todos.filter(
        (todo) => !todo.done && pinnedIds.has(todo.projectId),
      ),
    [data.todos, pinnedIds],
  );

  // 기준 프로젝트: 추적 중 → 가장 최근 작업 → 첫 고정
  const focusProject = useMemo(() => {
    if (trackingProjectId) {
      const tracked = pinnedProjects.find(
        (project) => project.id === trackingProjectId,
      );
      if (tracked) return tracked;
    }
    const latest = [...pinnedEntries].sort((left, right) =>
      right.workDate.localeCompare(left.workDate),
    )[0];
    if (latest) {
      const recent = pinnedProjects.find(
        (project) => project.id === latest.projectId,
      );
      if (recent) return recent;
    }
    return pinnedProjects[0];
  }, [trackingProjectId, pinnedProjects, pinnedEntries]);

  useEffect(() => {
    if (!focusProject) {
      setGit(null);
      return;
    }
    let cancelled = false;
    window.devdesk.git
      .dashboard(focusProject.projectPath)
      .then((dashboard: GitDashboard) => {
        if (!cancelled) setGit(dashboard);
      })
      .catch(() => {
        if (!cancelled) setGit(null);
      });
    return () => {
      cancelled = true;
    };
  }, [focusProject]);

  const today = toDateKey(new Date());
  const monthPrefix = today.slice(0, 7);
  const dateKeys = useMemo(() => recentDateKeys(RECENT_DAYS), []);
  const daily = useMemo(
    () => dailyTotals(pinnedEntries, dateKeys),
    [pinnedEntries, dateKeys],
  );
  const byProject = useMemo(
    () =>
      projectTotals(
        pinnedEntries.filter((entry) => entry.workDate.startsWith(monthPrefix)),
      ),
    [pinnedEntries, monthPrefix],
  );
  const perDayProjects = useMemo(() => {
    const map = new Map<string, ReturnType<typeof projectTotals>>();
    for (const key of dateKeys) {
      const forDay = pinnedEntries.filter((entry) => entry.workDate === key);
      if (forDay.length > 0) map.set(key, projectTotals(forDay));
    }
    return map;
  }, [pinnedEntries, dateKeys]);

  const todaySeconds = pinnedEntries
    .filter(
      (entry) =>
        entry.workDate === today && entry.projectId === focusProject?.id,
    )
    .reduce((total, entry) => total + entry.totalSeconds, 0);

  const lastWork = focusProject
    ? [...pinnedEntries]
      .filter(
        (entry) =>
          entry.projectId === focusProject.id && entry.workDate !== today,
      )
      .sort((left, right) => right.workDate.localeCompare(left.workDate))[0]
    : undefined;

  const openProjectTab = useCallback(
    (projectId: string, tab: string) => {
      navigate(`/projects/${projectId}?tab=${tab}`);
    },
    [navigate],
  );

  const dateLabel = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "long",
  }).format(new Date());

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Dashboard</h1>
          <p className={styles.dateSummary}>
            {dateLabel} / {pinnedProjects.length} pinned projects
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/projects/new")}
          className={styles.newProjectButton}
        >
          <Icon name="plus" size={13} /> New Project
        </button>
      </header>

      {loadError && <p className={styles.dateSummary}>{loadError}</p>}
      {loading && !loadError && (
        <p className={styles.dateSummary}>불러오는 중입니다.</p>
      )}

      {!loading && !loadError && pinnedProjects.length === 0 ? (
        <EmptyState message="고정한 프로젝트가 없습니다. Projects 에서 프로젝트를 고정하면 여기에 표시됩니다." />
      ) : (
        <>
          <div className={styles.workGrid}>
            <TodayCard
              project={focusProject}
              isTracking={trackingProjectId === focusProject?.id}
              todaySeconds={todaySeconds}
              lastWorkDate={lastWork?.workDate}
              lastWorkSeconds={lastWork?.totalSeconds}
              currentTodo={openTodos.find(
                (todo) => todo.projectId === focusProject?.id,
              )}
              changedFileCount={git ? git.files.length : null}
            />
            <OpenTodosSection
              todos={openTodos.slice(0, 3)}
              projects={pinnedProjects}
              onOpenTodo={(projectId) => openProjectTab(projectId, "todo")}
            />
          </div>

          <ProjectProgressSection
            projects={pinnedProjects}
            todos={data.todos}
            onOpenProject={(projectId) => navigate(`/projects/${projectId}`)}
          />

          <MonthSection
            daily={daily}
            byProject={byProject}
            perDayProjects={perDayProjects}
            activeDays={activeDayCount(pinnedEntries, monthPrefix)}
            monthDays={new Date(
              Number(monthPrefix.slice(0, 4)),
              Number(monthPrefix.slice(5, 7)),
              0,
            ).getDate()}
            monthSeconds={byProject.reduce(
              (total, item) => total + item.totalSeconds,
              0,
            )}
          />
        </>
      )}
    </div>
  );
}

export default DashboardPage;