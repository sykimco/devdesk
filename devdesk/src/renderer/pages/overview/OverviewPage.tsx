import type { ProjectRecord } from "../../../main/database/projectRepository";
import styles from "./OverviewPage.module.css";
import ContinueWorking from "./components/ContinueWorking";
import ProjectProgress from "./components/ProjectProgress";
import GitSnapshot from "./components/GitSnapshot";
import UpcomingTasks from "./components/UpcomingTasks";
import DevelopmentTime from "./components/DevelopmentTime";

type OverviewProps = {
  project: ProjectRecord;
};

function OverviewPage({ project }: OverviewProps) {
  return (
    <main className={styles.overview}>
      <ContinueWorking project={project} />
      <div className={styles.panelGrid}>
        <ProjectProgress />
        <GitSnapshot />
        <UpcomingTasks />
        <DevelopmentTime />
      </div>
    </main>
  );
}

export default OverviewPage;
