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
        className={styles.button}
      >
        ← Projects
      </button>
      <div className={styles.div}>
        <div>
          <h1 className={styles.heading}>{project.name}</h1>
          <p className={styles.text}>{project.projectPath}</p>
        </div>
        <div className={styles.div2}>
          <span className={styles.label}>{project.branch}</span>
          <button
            onClick={() => navigate('/sessions')}
            className={styles.button2}
          >
            <Icon name="play" size={12} />
            Start Session
          </button>
        </div>
      </div>

      <div className={styles.div3}>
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
        <div className={styles.div4}>
          <Card className={styles.card}>
            <p className={styles.text2}>Description</p>
            <p className={styles.text3}>{project.description}</p>
          </Card>
          <div className={styles.div5}>
            <StatTile label="Sessions" value={projectSessions.length} accent="#22d3ee" />
            <StatTile label="Open TODOs" value={projectTodos.filter((t) => !t.done).length} accent="#fbbf24" />
            <StatTile label="Errors Solved" value={projectErrors.length} accent="#4ade80" />
          </div>
          {projectSessions[0] && (
            <Card className={styles.card}>
              <p className={styles.text4}>Last Session</p>
              <div className={styles.div6}>
                {[
                  ['Date', projectSessions[0].startedAt.split(' ')[0]],
                  ['Duration', projectSessions[0].duration],
                  ['Branch', projectSessions[0].branch],
                  ['Commits', projectSessions[0].commits.length.toString()],
                ].map(([k, v]) => (
                  <div key={k} className={styles.div7}>
                    <span className={styles.label2}>{k}</span>
                    <span className={styles.label3}>{v}</span>
                  </div>
                ))}
              </div>
              <div className={styles.div8}>
                <p className={styles.text5}>{projectSessions[0].summary}</p>
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === 'sessions' && (
        <div className={styles.div9}>
          {projectSessions.map((s) => (
            <Card key={s.id} className={styles.card}>
              <div className={styles.div10}>
                <div>
                  <span className={styles.label4}>{s.startedAt}</span>
                  <span className={styles.label5}>{s.duration}</span>
                </div>
                <span className={styles.label6}>{s.branch}</span>
              </div>
              <p className={styles.text6}>{s.summary}</p>
              <div className={styles.div11}>
                {s.changedFiles.slice(0, 3).map((f) => (
                  <div key={f.path} className={styles.div2}>
                    <ChangeBadge type={f.type} />
                    <span className={styles.label7}>{f.path}</span>
                  </div>
                ))}
              </div>
              {s.nextTask && (
                <p className={styles.text7}>→ {s.nextTask}</p>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === 'todo' && (
        <div className={styles.div12}>
          {projectTodos.map((t) => (
            <Card key={t.id} className={styles.card2}>
              <input type="checkbox" defaultChecked={t.done} className={styles.input} />
              <PriorityDot priority={t.priority} />
              <span className={[styles.todoText, t.done ? styles.completedTodo : styles.openTodo].filter(Boolean).join(' ')}>{t.text}</span>
              <span className={styles.label8}>{t.createdAt}</span>
            </Card>
          ))}
        </div>
      )}

      {tab === 'api' && (
        <div className={styles.div9}>
          {projectApis.map((a) => (
            <Card key={a.id} className={styles.card}>
              <div className={styles.div13}>
                <MethodBadge method={a.method} />
                <span className={styles.label3}>{a.endpoint}</span>
                <span className={styles.label9}>{a.name}</span>
              </div>
              <p className={styles.text8}>{a.description}</p>
              {a.body && (
                <div className={styles.div14}>{a.body}</div>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === 'errors' && (
        <div className={styles.div9}>
          {projectErrors.map((e) => (
            <Card key={e.id} className={styles.card}>
              <div className={styles.div15}>
                <span className={styles.label10}>{e.title}</span>
                <span className={styles.label11}>Solved {e.solvedAt}</span>
              </div>
              <p className={styles.text9}>{e.description}</p>
              <div className={styles.div16}>
                <p className={styles.text10}>Solution</p>
                <p className={styles.label11}>{e.solution}</p>
              </div>
              <div className={styles.div17}>{e.tags.map((t) => <span key={t} className={styles.label12}>{t}</span>)}</div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'codemap' && (
        <div>
          <p className={styles.text11}>Showing dependency graph for <span className={styles.label13}>{project.name}</span></p>
          <CodeMapGraph highlightIds={[]} />
        </div>
      )}
    </div>
  );
}

export default ProjectDetailPage;
