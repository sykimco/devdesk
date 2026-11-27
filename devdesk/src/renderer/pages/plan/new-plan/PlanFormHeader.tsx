import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState } from "../../../app/store";
import styles from "./NewPlanPage.module.css";

type PlanFormHeaderProps = { projectId: string | undefined };

function PlanFormHeader({ projectId }: PlanFormHeaderProps) {
  const navigate = useNavigate();
  const project = useSelector((state: RootState) =>
    state.projects.items.find((item) => item.id === projectId),
  );

  return (
    <div className={styles.projectContext}>
      <h2>{project?.name ?? "프로젝트"}</h2>
      <p>{project?.projectPath ?? ""}</p>
      <nav aria-label="프로젝트 탭">
        <button
          type="button"
          onClick={() => navigate(`/projects/${projectId}?tab=overview`)}
        >
          Overview
        </button>
        <button
          type="button"
          className={styles.selectedTab}
          onClick={() => navigate(`/projects/${projectId}?tab=plan`)}
        >
          Plan
        </button>
        <button
          type="button"
          onClick={() => navigate(`/projects/${projectId}?tab=todo`)}
        >
          TODO
        </button>
        <span>Time Tracker</span>
        <span>Git</span>
        <span>Code Map</span>
        <span>Data Map</span>
      </nav>
    </div>
  );
}

export default PlanFormHeader;
