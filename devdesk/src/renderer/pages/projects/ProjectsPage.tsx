import styles from './ProjectsPage.module.css';
import { useNavigate } from 'react-router-dom';
import { PROJECTS } from '../../shared/data/mockData';
import { Card, Icon } from '../../shared/components/ui';

function ProjectsPage() {
  const navigate = useNavigate();
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Projects</h1>
        <button onClick={() => navigate('/projects/new')} className={styles.newProjectButton}>
          <Icon name="plus" size={13} />
          New Project
        </button>
      </div>
      <div className={styles.projectList}>
        {PROJECTS.map((p) => (
          <Card key={p.id} className={styles.projectCard} onClick={() => navigate(`/projects/${p.id}`)}>
            <div className={styles.projectSummary}>
              <div className={styles.projectDetails}>
                <div className={styles.projectTitleRow}>
                  <span className={styles.projectName}>{p.name}</span>
                  <span className={[styles.statusBadge, p.status === 'active'
                      ? styles.activeStatus
                      : styles.inactiveStatus].filter(Boolean).join(' ')}>{p.status}</span>
                  <span className={styles.languageBadge}>{p.language}</span>
                </div>
                <p className={styles.projectDescription}>{p.description}</p>
                <div className={styles.projectMeta}>
                  <span className={styles.lastSession}>
                    <span className={styles.lastSessionLabel}>last session</span> {p.lastSession}
                  </span>
                  <span className={styles.branchName}>{p.branch}</span>
                </div>
              </div>
              <div className={styles.nextTaskPanel}>
                <p className={styles.nextTaskLabel}>next</p>
                <p className={styles.nextTask}>→ {p.nextTask}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default ProjectsPage;
