import styles from './ProjectDetailPage.module.css';
import { useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { PROJECTS, SESSIONS, TODOS, API_NOTES, ERRORS } from '../../shared/data/mockData';
import { Card, StatTile, ChangeBadge, MethodBadge, Icon, EmptyState } from '../../shared/components/ui';
import CodeMapGraph from '../code-map/components/CodeMapGraph';
import TodoPage from '../todo/TodoPage';

function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const project = PROJECTS.find((p) => p.id === id) || PROJECTS[0];
  const projectSessions = SESSIONS.filter((s) => s.projectId === project.id);
  const projectTodos = TODOS.filter((t) => t.projectId === project.id);
  const projectApis = API_NOTES.filter((a) => a.projectId === project.id);
  const projectErrors = ERRORS.filter((e) => e.projectId === project.id);

  const TABS = [
    { key: 'overview', label: 'Overview' },
    { key: 'todo', label: `TODO (${projectTodos.filter((t) => !t.done).length})` },
    { key: 'session', label: 'Sessions' },
    { key: 'git', label: 'Git' },
    { key: 'codemap', label: 'Code Map' },
    { key: 'datamap', label: 'Data Map' },
    { key: 'errors', label: 'Error' },
    { key: 'api', label: 'API' },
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

          <div>
            <p>PROGRESS</p>
            <p>72%</p>
            <p>13/18 TODO DONE</p>
            <p>프로그레스 바</p>
            <p>TODO 보기</p>
          </div>

          <div>
            <p>GIT</p>
            <p>(체크표시) Repository</p>
            <p>깃 커밋명</p>
            <p>깃 커밋된 파일들</p>
            <p>Git 보기</p>
          </div>

          <div>
            <p>Current Todo</p>
            <p>Status Effect 구현</p>
            <p>IN_PROGRESS</p>
          </div>

          <div>
            <p>Last Development</p>
            <p>어제 1h 35m</p>
            <p>3 files changed</p>
          </div>

          <div>
            <p>Code Analysis</p>
            <p>238 nodes</p>
            <p>412 dependencies</p>
            <p>Code Map 열기</p>
          </div>

          <div>
            <p>Data Analysis</p>
            <p>84 entities</p>
            <p>127 relations</p>
            <p>Data Map 열기</p>
          </div>

          <div>
            <p>API NOTES 4</p>
            <p>POST /api/battle/start</p>
            <p>API 보기</p>
          </div>

          <div>
            <p>Error Log 4</p>
            <p>Save 슬롯 덮어쓰기</p>
            <p>Open</p>
            <p>Errors 보기</p>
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

      {tab === 'todo' && (
        <div className={styles.todoList}>
          <TodoPage />
        </div>
      )}

      {tab === 'session' && (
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

      {tab === 'git' && (
        <EmptyState message="Git view is not implemented yet" />
      )}

      {tab === 'codemap' && (
        <div>
          <p className={styles.codeMapIntro}>Showing dependency graph for <span className={styles.codeMapProjectName}>{project.name}</span></p>
          <CodeMapGraph highlightIds={[]} />
        </div>
      )}

      {tab === 'datamap' && (
        <EmptyState message="Data Map view is not implemented yet" />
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
    </div>
  );
}

export default ProjectDetailPage;
