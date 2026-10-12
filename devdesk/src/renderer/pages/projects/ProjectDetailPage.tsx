import styles from './ProjectDetailPage.module.css';
import { useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { PROJECTS, TODOS } from '../../shared/data/mockData';
import {Icon} from '../../shared/components/ui';
import TodoPage from '../todo/TodoPage';
import SessionsPage from '../sessions/SessionsPage';
import GitPage from '../git/GitPage';
import CodeMapPage from '../code-map/CodeMapPage';
import OverviewPage from '../overview/OverviewPage';
import DataMapPage from '../data-map/DataMapPage';

function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const project = PROJECTS.find((p) => p.id === id) || PROJECTS[0];
  const projectTodos = TODOS.filter((t) => t.projectId === project.id);

  const TABS = [
    { key: 'overview', label: 'Overview' },
    { key: 'todo', label: `TODO (${projectTodos.filter((t) => !t.done).length})` },
    { key: 'session', label: 'Sessions' },
    { key: 'git', label: 'Git' },
    { key: 'codemap', label: 'Code Map' },
    { key: 'datamap', label: 'Data Map' }
  ] as const;
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('overview');

  return (
    <div className={styles.page}>
      <button
        onClick={() => navigate('/projects')}
        className={styles.backLink}
      >
        ← Projects
      </button>
      <div className={styles.projectHeader}>
        <div>
          <h1 className={styles.projectName}>{project.name}</h1>
          <p className={styles.projectPath}>{project.projectPath}</p>
        </div>
        <div className={styles.metaRow}>
          <span className={styles.branchBadge}>{project.branch}</span>
          <button
            onClick={() => navigate('/sessions')}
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
            onClick={() => setTab(t.key)}
            className={[styles.tabButton, tab === t.key
                ? styles.activeTab
                : styles.inactiveTab].filter(Boolean).join(' ')}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div>
          <OverviewPage/>
        </div>
       
      )}

      {tab === 'todo' && (
        <div className={styles.todoList}>
          <TodoPage />
        </div>
      )}

      {tab === 'session' && (
        <div>
          <SessionsPage/>
        </div>        
      )}

      {tab === 'git' && (
        <div>
          <GitPage />
        </div>
      )}

      {tab === 'codemap' && (
        <div>
          <CodeMapPage/>
        </div>
      )}

      {tab === 'datamap' && (
        <div>
          <DataMapPage/>
        </div>
      )}
    </div>
  );
}

export default ProjectDetailPage;
