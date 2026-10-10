import styles from './SessionsPage.module.css';
import type { Session } from '../../shared/types/models';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { SESSIONS } from '../../shared/data/mockData';
import { Card, ChangeBadge, Icon, SectionHeader, EmptyState } from '../../shared/components/ui';

function SessionsPage() {
  const navigate = useNavigate();
  const [activeSession, setActiveSession] = useState(false);
  const [selected, setSelected] = useState<Session | null>(null);

  return (
    <div className={styles.page}>
      <div className={styles.div}>
        <h1 className={styles.heading}>Sessions</h1>
        <button
          onClick={() => setActiveSession((v) => !v)}
          className={[styles.sessionButton, activeSession
              ? styles.stopSession
              : styles.startSession].filter(Boolean).join(' ')}
        >
          <Icon name={activeSession ? 'stop' : 'play'} size={12} />
          {activeSession ? 'End Session' : 'Start Session'}
        </button>
      </div>

      {activeSession && (
        <Card className={styles.card}>
          <div className={styles.div2}>
            <span className={styles.label} />
            <span className={styles.label2}>Active Session</span>
          </div>
          <div className={styles.div3}>
            {[
              ['Project', 'Ashen Heaven'],
              ['Branch', 'feat/battle-status'],
              ['Start', '16:32'],
              ['Commit', 'e9b14fa'],
            ].map(([k, v]) => (
              <div key={k}>
                <p className={styles.text}>{k}</p>
                <p className={styles.text2}>{v}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className={styles.div4}>
        <div className={styles.div5}>
          <SectionHeader title={`History (${SESSIONS.length})`} />
          {SESSIONS.map((s) => (
            <Card
              key={s.id}
              className={[styles.sessionItem, selected?.id === s.id ? styles.selectedSession : ''].filter(Boolean).join(' ')}
              onClick={() => setSelected(s)}
            >
              <div className={styles.div6}>
                <span className={styles.label3}>{s.projectName}</span>
                <span className={styles.label4}>{s.duration}</span>
              </div>
              <p className={styles.text3}>{s.startedAt}</p>
              <p className={styles.text4}>{s.summary}</p>
            </Card>
          ))}
        </div>

        <div className={styles.div7}>
          {selected ? (
            <div className={styles.div8}>
              <SectionHeader title="Session Detail" />
              <Card className={styles.card2}>
                <div className={styles.div9}>
                  {[
                    ['Project', selected.projectName],
                    ['Branch', selected.branch],
                    ['Duration', selected.duration],
                    ['Start', selected.startedAt],
                    ['Start Commit', selected.startCommit],
                    ['End Commit', selected.endCommit],
                  ].map(([k, v]) => (
                    <div key={k} className={styles.div10}>
                      <span className={styles.label5}>{k}</span>
                      <span className={styles.label6}>{v}</span>
                    </div>
                  ))}
                </div>

                <div className={styles.div11}>
                  <p className={styles.text5}>Summary</p>
                  <p className={styles.text6}>{selected.summary}</p>
                </div>

                {selected.nextTask && (
                  <div className={styles.div11}>
                    <p className={styles.text5}>Next Task</p>
                    <p className={styles.text7}>{selected.nextTask}</p>
                  </div>
                )}

                {selected.memo && (
                  <div className={styles.div12}>
                    <p className={styles.text5}>Memo</p>
                    <p className={styles.text6}>{selected.memo}</p>
                  </div>
                )}
              </Card>

              <Card className={styles.card2}>
                <p className={styles.text8}>Changed Files</p>
                <div className={styles.div13}>
                  {selected.changedFiles.map((f) => (
                    <div key={f.path} className={styles.div14}>
                      <ChangeBadge type={f.type} />
                      <span className={styles.label7}>{f.path}</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className={styles.card2}>
                <p className={styles.text8}>Commits</p>
                <div className={styles.div13}>
                  {selected.commits.map((c) => (
                    <p key={c} className={styles.label7}>{c}</p>
                  ))}
                </div>
              </Card>

              <button
                onClick={() => navigate('/code-map')}
                className={styles.button}
              >
                View Changes on Code Map →
              </button>
            </div>
          ) : (
            <EmptyState message="Select a session" />
          )}
        </div>
      </div>
    </div>
  );
}

export default SessionsPage;
