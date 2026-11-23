
import styles from './ProjectsPage.module.css';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../app/store';
import { Card, Icon } from '../../shared/components/ui';

function ProjectsPage() {
  const navigate = useNavigate();

  const projects = useSelector(
    (state: RootState) => state.projects.items
  );

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Projects</h1>

        <button
          onClick={() => navigate('/projects/new')}
          className={styles.newProjectButton}
        >
          <Icon name="plus" size={13} />
          New Project
        </button>
      </div>

      <div className={styles.projectList}>
        {projects.length === 0 ? (
          <p>등록된 프로젝트가 없습니다.</p>
        ) : (
          projects.map((project) => (
            <Card
              key={project.id}
              className={styles.projectCard}
              onClick={() =>
                navigate(`/projects/${project.id}`)
              }
            >
              <div className={styles.projectSummary}>
                <div className={styles.projectDetails}>
                  <div className={styles.projectTitleRow}>
                    <span className={styles.projectName}>
                      {project.name}
                    </span>

                    <span
                      className={[
                        styles.statusBadge,
                        project.status === 'active'
                          ? styles.activeStatus
                          : styles.inactiveStatus,
                      ].join(' ')}
                    >
                      {project.status}
                    </span>
                  </div>

                  {project.description && (
                    <p className={styles.projectDescription}>
                      {project.description}
                    </p>
                  )}

                  <div className={styles.projectMeta}>
                    <span className={styles.lastSession}>
                      <span className={styles.lastSessionLabel}>
                        path
                      </span>
                      {' '}
                      {project.projectPath}
                    </span>
                  </div>
                </div>

                <div className={styles.nextTaskPanel}>
                  <p className={styles.nextTaskLabel}>
                    target
                  </p>

                  <p className={styles.nextTask}>
                    {project.targetDate ?? '미정'}
                  </p>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

export default ProjectsPage;
