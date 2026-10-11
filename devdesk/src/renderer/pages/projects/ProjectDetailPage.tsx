import styles from './ProjectDetailPage.module.css';
import { useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { PROJECTS, SESSIONS, TODOS, API_NOTES, ERRORS } from '../../shared/data/mockData';
import { Card, StatTile, ChangeBadge, PriorityDot, MethodBadge, Icon } from '../../shared/components/ui';
import CodeMapGraph from '../code-map/components/CodeMapGraph';

function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const project = PROJECTS.find((p) => p.id === id) || PROJECTS[0];
  const [tab, setTab] = useState<'overview' | 'todo' | 'api' | 'errors' | 'sessions' | 'codemap'>('overview');

  const projectSessions = SESSIONS.filter((s) => s.projectId === project.id);
  const projectTodos = TODOS.filter((t) => t.projectId === project.id);
  const projectApis = API_NOTES.filter((a) => a.projectId === project.id);
  const projectErrors = ERRORS.filter((e) => e.projectId === project.id);

  const TABS = [
    { key: 'overview', label: 'Overview' },
    { key: 'todo', label: `TODO (${projectTodos.filter((t) => !t.done).length})` },
    { key: 'api', label: 'API Notes' },
    { key: 'errors', label: 'Error Log' },
    { key: 'sessions', label: 'Sessions' },
    { key: 'codemap', label: 'Code Map' },
  ] as const;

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
        <div className={styles.overviewContent}>
          <Card className={styles.contentCard}>
            <p className={styles.sectionLabel}>Description</p>
            <p className={styles.description}>{project.description}</p>
          </Card>
          <div className={styles.statsGrid}>
            <StatTile label="Sessions" value={projectSessions.length} accent="#22d3ee" />
            <StatTile label="Open TODOs" value={projectTodos.filter((t) => !t.done).length} accent="#fbbf24" />
            <StatTile label="Errors Solved" value={projectErrors.length} accent="#4ade80" />
          </div>
          {projectSessions[0] && (
            <Card className={styles.contentCard}>
              <p className={styles.lastSessionTitle}>Last Session</p>
              <div className={styles.sessionFacts}>
                {[
                  ['Date', projectSessions[0].startedAt.split(' ')[0]],
                  ['Duration', projectSessions[0].duration],
                  ['Branch', projectSessions[0].branch],
                  ['Commits', projectSessions[0].commits.length.toString()],
                ].map(([k, v]) => (
                  <div key={k} className={styles.factRow}>
                    <span className={styles.factLabel}>{k}</span>
                    <span className={styles.factValue}>{v}</span>
                  </div>
                ))}
              </div>
              <div className={styles.summaryFooter}>
                <p className={styles.lastSessionSummary}>{projectSessions[0].summary}</p>
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === 'sessions' && (
        <div className={styles.recordList}>
          {projectSessions.map((s) => (
            <Card key={s.id} className={styles.contentCard}>
              <div className={styles.sessionHeader}>
                <div>
                  <span className={styles.sessionDate}>{s.startedAt}</span>
                  <span className={styles.sessionDuration}>{s.duration}</span>
                </div>
                <span className={styles.sessionBranch}>{s.branch}</span>
              </div>
              <p className={styles.sessionSummary}>{s.summary}</p>
              <div className={styles.changedFiles}>
                {s.changedFiles.slice(0, 3).map((f) => (
                  <div key={f.path} className={styles.metaRow}>
                    <ChangeBadge type={f.type} />
                    <span className={styles.filePath}>{f.path}</span>
                  </div>
                ))}
              </div>
              {s.nextTask && (
                <p className={styles.nextTask}>→ {s.nextTask}</p>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === 'todo' && (
        <div className={styles.todoList}>
          {projectTodos.map((t) => (
            <Card key={t.id} className={styles.todoCard}>
              <input type="checkbox" defaultChecked={t.done} className={styles.todoCheckbox} />
              <PriorityDot priority={t.priority} />
              <span className={[styles.todoText, t.done ? styles.completedTodo : styles.openTodo].filter(Boolean).join(' ')}>{t.text}</span>
              <span className={styles.todoDate}>{t.createdAt}</span>
            </Card>
          ))}
        </div>
      )}

      {tab === 'api' && (
        <div className={styles.recordList}>
          {projectApis.map((a) => (
            <Card key={a.id} className={styles.contentCard}>
              <div className={styles.apiEndpointRow}>
                <MethodBadge method={a.method} />
                <span className={styles.factValue}>{a.endpoint}</span>
                <span className={styles.apiName}>{a.name}</span>
              </div>
              <p className={styles.apiDescription}>{a.description}</p>
              {a.body && (
                <div className={styles.requestBody}>{a.body}</div>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === 'errors' && (
        <div className={styles.recordList}>
          {projectErrors.map((e) => (
            <Card key={e.id} className={styles.contentCard}>
              <div className={styles.errorHeader}>
                <span className={styles.errorTitle}>{e.title}</span>
                <span className={styles.errorAccentText}>Solved {e.solvedAt}</span>
              </div>
              <p className={styles.errorDescription}>{e.description}</p>
              <div className={styles.solutionPanel}>
                <p className={styles.solutionLabel}>Solution</p>
                <p className={styles.errorAccentText}>{e.solution}</p>
              </div>
              <div className={styles.errorTags}>{e.tags.map((t) => <span key={t} className={styles.errorTag}>{t}</span>)}</div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'codemap' && (
        <div>
          <p className={styles.codeMapIntro}>Showing dependency graph for <span className={styles.codeMapProjectName}>{project.name}</span></p>
          <CodeMapGraph highlightIds={[]} />
        </div>
      )}
    </div>
  );
}

export default ProjectDetailPage;
