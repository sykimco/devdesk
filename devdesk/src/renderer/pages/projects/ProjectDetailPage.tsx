import styles from "./ProjectDetailPage.module.css";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../app/store";
import { setProjectPinned } from "../../features/projects/projectSlice";
import { PinLimitModal } from "../../features/projects/PinLimitModal";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Icon } from "../../shared/components/ui";
import TodoPage from "../todo/TodoPage";
import NotesPage from "../notes/NotesPage";
import TimeTrackerPage from "../time-tracker/TimeTrackerPage";
import GitPage from "../git/GitPage";
import HealthPage from "../code-map/HealthPage";
import OverviewPage from "../overview/OverviewPage";
import PlanPage from "../plan/PlanPage";
import { useTimeTracker } from "../../features/time-tracker/useTimeTracker";

type TabKey = "overview" | "plan" | "notes" | "todo" | "time-tracker" | "git" | "codemap";

function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [pinLimitOpen, setPinLimitOpen] = useState(false);
  const project = useSelector((state: RootState) =>
    state.projects.items.find((item) => item.id === id),
  );
  const tracker = useTimeTracker(id);
  const isTracking = tracker.snapshot?.isRunning ?? false;
  const blockingProject = useSelector((state: RootState) =>
    state.projects.items.find((item) => item.id === tracker.blockedByProjectId),
  );
  const startBlocked = !isTracking && tracker.blockedByProjectId !== null;
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const tab: TabKey =
    requestedTab === "plan" ||
    requestedTab === "notes" ||
    requestedTab === "todo" ||
    requestedTab === "time-tracker" ||
    requestedTab === "git" ||
    requestedTab === "codemap"
      ? requestedTab
      : requestedTab === "session"
        ? "time-tracker"
        : "overview";

  const togglePin = async () => {
    if (!project) return;
    const result = await dispatch(
      setProjectPinned({ projectId: project.id, pinned: !project.pinnedAt }),
    ).unwrap();
    if (!result.ok) setPinLimitOpen(true);
  };

  if (!project) {
    return <p>프로젝트를 불러오는 중이거나 찾을 수 없습니다.</p>;
  }

  const TABS = [
    { key: "overview", label: "Overview" },
    { key: "plan", label: "Plan" },
    { key: "notes", label: "Notes" },
    { key: "time-tracker", label: "Time Tracker" },
    { key: "git", label: "Git" },
    { key: "codemap", label: "Health" },
  ] as const;

  return (
    <div
      className={[
        styles.page,
        tab === "overview" ||
        tab === "plan" ||
        tab === "time-tracker" ||
        tab === "git" ||
        tab === "codemap"
          ? styles.overviewPage
          : "",
        tab === "codemap" ? styles.codeMapPage : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <button onClick={() => navigate("/")} className={styles.backLink}>
        ← Dashboard
      </button>
      <div className={styles.projectHeader}>
        <div>
          <div className={styles.nameRow}>
            <h1 className={styles.projectName}>{project.name}</h1>
            <button
              type="button"
              aria-label={project.pinnedAt ? "고정 해제" : "고정"}
              aria-pressed={Boolean(project.pinnedAt)}
              className={
                project.pinnedAt ? styles.pinnedButton : styles.pinButton
              }
              onClick={() => void togglePin()}
            >
              <Icon name={project.pinnedAt ? "pinFilled" : "pin"} size={15} />
            </button>
          </div>
          <p className={styles.projectPath}>{project.projectPath}</p>
          <PinLimitModal
            project={pinLimitOpen ? { id: project.id, name: project.name } : null}
            onClose={() => setPinLimitOpen(false)}
          />
        </div>
        <div className={styles.metaRow}>
          {tab !== "time-tracker" && (
            <button
              type="button"
              onClick={() => {
                if (isTracking) {
                  void tracker.pause();
                } else {
                  void tracker.start();
                }
              }}
              className={styles.startSessionButton}
              disabled={startBlocked}
              title={
                startBlocked
                  ? `${blockingProject?.name ?? "다른 프로젝트"} 을(를) 측정하고 있어요. 먼저 멈춰 주세요.`
                  : undefined
              }
            >
              <Icon name={isTracking ? "pause" : "play"} size={12} />
              {isTracking ? "Pause Tracking" : "Start Tracking"}
            </button>
          )}
          {tab !== "time-tracker" && startBlocked && (
            <span className={styles.trackingElsewhere}>
              {blockingProject?.name ?? "다른 프로젝트"} 측정 중
            </span>
          )}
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

      {tab === "notes" && <NotesPage key={project.id} projectId={project.id} />}

      {tab === "todo" && (
        <div className={styles.todoList}>
          <TodoPage projectId={project.id} />
        </div>
      )}

      {tab === "time-tracker" && (
        <div>
          <TimeTrackerPage projectId={project.id} />
        </div>
      )}

      {tab === "git" && (
        <div>
          <GitPage projectPath={project.projectPath} />
        </div>
      )}

      {tab === "codemap" && (
        <div className={styles.codeMapContent}>
          <HealthPage projectId={project.id} projectPath={project.projectPath} />
        </div>
      )}
    </div>
  );
}

export default ProjectDetailPage;
