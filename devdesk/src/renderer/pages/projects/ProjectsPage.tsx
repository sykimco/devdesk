import { useState } from 'react';
import styles from './ProjectsPage.module.css';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../app/store';
import { setProjectPinned } from '../../features/projects/projectSlice';
import { Card, Icon } from '../../shared/components/ui';

function ProjectsPage() {
  const navigate = useNavigate();

  const projects = useSelector(
    (state: RootState) => state.projects.items
  );

  const dispatch = useDispatch<AppDispatch>();
  const [pinMessage, setPinMessage] = useState<{
    projectId: string;
    text: string;
  } | null>(null);

  const togglePin = async (projectId: string, pinned: boolean) => {
    setPinMessage(null);
    const result = await dispatch(
      setProjectPinned({ projectId, pinned }),
    ).unwrap();
    if (!result.ok) {
      setPinMessage({
        projectId,
        text: `고정은 ${result.pinnedNames.length}개까지입니다. ${result.pinnedNames.join(', ')} 중 하나를 해제하세요.`,
      });
    }
  };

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
                    <button
                      type="button"
                      aria-label={project.pinnedAt ? '고정 해제' : '고정'}
                      aria-pressed={Boolean(project.pinnedAt)}
                      className={
                        project.pinnedAt ? styles.pinnedButton : styles.pinButton
                      }
                      onClick={(event) => {
                        event.stopPropagation();
                        void togglePin(project.id, !project.pinnedAt);
                      }}
                    >
                      <Icon name="pin" size={13} />
                    </button>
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
                    {pinMessage?.projectId === project.id && (
                      <p className={styles.pinMessage}>{pinMessage.text}</p>
                    )}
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
