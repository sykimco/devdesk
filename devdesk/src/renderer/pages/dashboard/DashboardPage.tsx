import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./DashboardPage.module.css";
import type {
  ProjectRecord,
  TodoRecord,
} from "../../../main/database/projectRepository";
import type { DailyWorkTime } from "../../shared/types/timeTracker";
import type { GitDashboard } from "../../shared/types/git";
import { Icon, SectionHeader, StatTile } from "../../shared/components/ui";
import DevelopmentSection from "./components/DevelopmentSection";
import OpenTodosSection from "./components/OpenTodosSection";
import ProjectProgressSection from "./components/ProjectProgressSection";
import RecentActivitySection, {
  type RecentWorkEntry,
} from "./components/RecentActivitySection";

type DashboardData = {
  projects: ProjectRecord[];
  todos: TodoRecord[];
  workEntries: RecentWorkEntry[];
};

const EMPTY_DATA: DashboardData = {
  projects: [],
  todos: [],
  workEntries: [],
};

function todayKey(): string {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/**
 * 프로젝트 목록을 받은 뒤 프로젝트마다 할 일과 작업 시간을 병렬로 조회한다.
 * 로컬 SQLite 이고 프로젝트 수가 많지 않아 호출을 묶지 않았다.
 */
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

  const todos = perProject.flatMap((entry) => entry.todos);
  const workEntries = perProject
    .flatMap(({ project, workTimes }) =>
      workTimes.map((work: DailyWorkTime) => ({
        projectId: project.id,
        projectName: project.name,
        workDate: work.workDate,
        totalSeconds: work.totalSeconds,
      })),
    )
    .sort((left, right) => right.workDate.localeCompare(left.workDate));

  return { projects, todos, workEntries };
}

function DashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [git, setGit] = useState<GitDashboard | null>(null);
  const [gitLoading, setGitLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    loadDashboardData()
      .then((loaded) => {
        if (!cancelled) {
          setData(loaded);
          setLoadError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError("프로젝트 정보를 불러오지 못했습니다.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const activeProjects = useMemo(
    () => data.projects.filter((project) => project.status === "active"),
    [data.projects],
  );
  const openTodos = useMemo(
    () => data.todos.filter((todo) => !todo.done),
    [data.todos],
  );
  const doneTodoCount = data.todos.length - openTodos.length;
  const focusProject = activeProjects[0];

  const currentTodo = focusProject
    ? openTodos.find((todo) => todo.projectId === focusProject.id)
    : undefined;

  const lastWork = focusProject
    ? data.workEntries.find((entry) => entry.projectId === focusProject.id)
    : undefined;

  const today = todayKey();
  const todayEntries = data.workEntries.filter(
    (entry) => entry.workDate === today,
  );
  const todaySeconds = todayEntries.reduce(
    (total, entry) => total + entry.totalSeconds,
    0,
  );

  // Git 정보는 디스크를 읽으므로 화면에 보이는 프로젝트 하나만 조회한다.
  useEffect(() => {
    if (!focusProject) {
      setGit(null);
      return;
    }

    let cancelled = false;
    setGitLoading(true);

    window.devdesk.git
      .dashboard(focusProject.projectPath)
      .then((dashboard: GitDashboard) => {
        if (!cancelled) {
          setGit(dashboard);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setGit(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setGitLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [focusProject]);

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
            {dateLabel} / {activeProjects.length} active projects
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

      <ProjectProgressSection
        projects={activeProjects}
        todos={data.todos}
        onOpenProject={(projectId) => navigate(`/projects/${projectId}`)}
      />

      <div className={styles.workGrid}>
        <OpenTodosSection
          todos={openTodos.slice(0, 3)}
          projects={data.projects}
          onOpenTodo={(projectId) => openProjectTab(projectId, "todo")}
        />
        <DevelopmentSection
          project={focusProject}
          currentTodo={currentTodo}
          lastWork={lastWork}
          git={git}
          gitLoading={gitLoading}
          onOpenCodeMap={() =>
            focusProject && openProjectTab(focusProject.id, "codemap")
          }
        />
      </div>

      <section>
        <SectionHeader title="Overview" />
        <div className={styles.overviewGrid}>
          <StatTile
            label="Active Projects"
            value={activeProjects.length}
            accent="#22d3ee"
          />
          <StatTile
            label="Open TODOs"
            value={openTodos.length}
            accent="#fbbf24"
          />
          <StatTile
            label="Tracked Days"
            value={data.workEntries.length}
            accent="#4ade80"
          />
          <StatTile
            label="Completed TODOs"
            value={doneTodoCount}
            accent="#a78bfa"
          />
        </div>
      </section>

      <RecentActivitySection
        entries={data.workEntries.slice(0, 4)}
        todaySeconds={todaySeconds}
        todayProjectCount={todayEntries.length}
        onOpenWork={(projectId) => openProjectTab(projectId, "time-tracker")}
      />
    </div>
  );
}

export default DashboardPage;
