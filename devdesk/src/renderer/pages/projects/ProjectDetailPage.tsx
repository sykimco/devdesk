import styles from "./ProjectDetailPage.module.css";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Icon } from "../../shared/components/ui";
import TodoPage from "../todo/TodoPage";
import SessionsPage from "../sessions/SessionsPage";
import GitPage from "../git/GitPage";
import CodeMapPage from "../code-map/CodeMapPage";
import OverviewPage from "../overview/OverviewPage";
import DataMapPage from "../data-map/DataMapPage";
import PlanPage from "../plan/PlanPage";

type TabKey =
  "overview" | "plan" | "todo" | "session" | "git" | "codemap" | "datamap";

function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const project = useSelector((state: RootState) =>
    state.projects.items.find((item) => item.id === id),
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const tab: TabKey =
    requestedTab === "plan" ||
    requestedTab === "todo" ||
    requestedTab === "session" ||
    requestedTab === "git" ||
    requestedTab === "codemap" ||
    requestedTab === "datamap"
      ? requestedTab
      : "overview";

  if (!project) {
    return <p>프로젝트를 불러오는 중이거나 찾을 수 없습니다.</p>;
  }

  const TABS = [
    { key: "overview", label: "Overview" },
    { key: "plan", label: "Plan" },
    { key: "todo", label: "TODO" },
    { key: "session", label: "Sessions" },
    { key: "git", label: "Git" },
    { key: "codemap", label: "Code Map" },
    { key: "datamap", label: "Data Map" },
  ] as const;

  return (
    <div
      className={[
        styles.page,
        tab === "overview" ||
        tab === "plan" ||
        tab === "session" ||
        tab === "git" ||
        tab === "codemap" ||
        tab === "datamap"
          ? styles.overviewPage
          : "",
        tab === "codemap" ? styles.codeMapPage : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <button onClick={() => navigate("/projects")} className={styles.backLink}>
        ← Projects
      </button>
      <div className={styles.projectHeader}>
        <div>
          <h1 className={styles.projectName}>{project.name}</h1>
          <p className={styles.projectPath}>{project.projectPath}</p>
        </div>
        <div className={styles.metaRow}>
          <button
            onClick={() => navigate("/sessions")}
            className={styles.startSessionButton}
          >
            <Icon name="play" size={12} />
            Start Session
          </button>
        </div>
      </div>

      <div className={styles.tabBar}>
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setSearchParams({ tab: t.key })}
            className={[
              styles.tabButton,
              tab === t.key ? styles.activeTab : styles.inactiveTab,
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div>
          <OverviewPage project={project} />
        </div>
      )}

      {tab === "plan" && (
        <div>
          <PlanPage projectId={project.id} />
        </div>
      )}

      {tab === "todo" && (
        <div className={styles.todoList}>
          <TodoPage projectId={project.id} />
        </div>
      )}

      {tab === "session" && (
        <div>
          <SessionsPage projectId={project.id} />
        </div>
      )}

      {tab === "git" && (
        <div>
          <GitPage projectPath={project.projectPath} />
        </div>
      )}

      {tab === "codemap" && (
        <div className={styles.codeMapContent}>
          <CodeMapPage projectPath={project.projectPath} />
        </div>
      )}

      {tab === "datamap" && (
        <div>
          <DataMapPage projectPath={project.projectPath} />
        </div>
      )}
    </div>
  );
}

export default ProjectDetailPage;
