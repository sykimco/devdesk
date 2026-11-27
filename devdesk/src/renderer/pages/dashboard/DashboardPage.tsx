import styles from "./DashboardPage.module.css";
import { useNavigate } from "react-router-dom";
import {
  CODE_EDGES,
  CODE_NODES,
  ERRORS,
  PROJECTS,
  SESSIONS,
  TODOS,
} from "../../shared/data/mockData";
import { Icon, SectionHeader, StatTile } from "../../shared/components/ui";
import DevelopmentSection from "./components/DevelopmentSection";
import OpenTodosSection from "./components/OpenTodosSection";
import ProjectProgressSection from "./components/ProjectProgressSection";
import RecentActivitySection from "./components/RecentActivitySection";

function DashboardPage() {
  const navigate = useNavigate();
  const activeProjects = PROJECTS.filter(
    (project) => project.status === "active",
  );
  const openTodos = TODOS.filter((todo) => !todo.done);
  const focusProject = activeProjects[0];
  const currentTodo = focusProject
    ? openTodos.find((todo) => todo.projectId === focusProject.id)
    : undefined;
  const lastSession = focusProject
    ? SESSIONS.filter((session) => session.projectId === focusProject.id).sort(
        (left, right) => right.startedAt.localeCompare(left.startedAt),
      )[0]
    : undefined;
  const recentSessions = SESSIONS.slice(0, 2);
  const recentError = ERRORS[0];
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
            {dateLabel} · {activeProjects.length} active projects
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

      <ProjectProgressSection
        projects={activeProjects}
        todos={TODOS}
        onOpenProject={(projectId) => navigate(`/projects/${projectId}`)}
      />

      <div className={styles.workGrid}>
        <OpenTodosSection
          todos={openTodos.slice(0, 3)}
          projects={PROJECTS}
          onOpenTodos={() => navigate("/todo")}
        />
        <DevelopmentSection
          project={focusProject}
          currentTodo={currentTodo}
          lastSession={lastSession}
          codeNodeCount={CODE_NODES.length}
          codeEdgeCount={CODE_EDGES.length}
          onOpenCodeMap={() => navigate("/code-map")}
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
            label="Time Tracker Records"
            value={SESSIONS.length}
            accent="#4ade80"
          />
          <StatTile
            label="Errors Solved"
            value={ERRORS.filter((error) => error.solvedAt).length}
            accent="#a78bfa"
          />
        </div>
      </section>

      <RecentActivitySection
        sessions={recentSessions}
        recentError={recentError}
        onOpenSessions={() => navigate("/time-tracker")}
      />
    </div>
  );
}

export default DashboardPage;
