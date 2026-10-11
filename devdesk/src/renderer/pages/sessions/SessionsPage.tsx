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
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Sessions</h1>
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
        <Card className={styles.activeSessionCard}>
          <div className={styles.activeSessionHeader}>
            <span className={styles.statusDot} />
            <span className={styles.activeSessionLabel}>Active Session</span>
          </div>
          <div className={styles.sessionFacts}>
            {[
              ['Project', 'Ashen Heaven'],
              ['Branch', 'feat/battle-status'],
              ['Start', '16:32'],
              ['Commit', 'e9b14fa'],
            ].map(([k, v]) => (
              <div key={k}>
                <p className={styles.factLabel}>{k}</p>
                <p className={styles.factValue}>{v}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className={styles.sessionLayout}>
        <div className={styles.historyList}>
          <SectionHeader title={`History (${SESSIONS.length})`} />
          {SESSIONS.map((s) => (
            <Card
              key={s.id}
              className={[styles.sessionItem, selected?.id === s.id ? styles.selectedSession : ''].filter(Boolean).join(' ')}
              onClick={() => setSelected(s)}
            >
              <div className={styles.historyItemHeader}>
                <span className={styles.historyProject}>{s.projectName}</span>
                <span className={styles.historyDuration}>{s.duration}</span>
              </div>
              <p className={styles.historyDate}>{s.startedAt}</p>
              <p className={styles.historySummary}>{s.summary}</p>
            </Card>
          ))}
        </div>

        <div className={styles.detailPanel}>
          {selected ? (
            <div className={styles.detailStack}>
              <SectionHeader title="Session Detail" />
              <Card className={styles.detailCard}>
                <div className={styles.detailFacts}>
                  {[
                    ['Project', selected.projectName],
                    ['Branch', selected.branch],
                    ['Duration', selected.duration],
                    ['Start', selected.startedAt],
                    ['Start Commit', selected.startCommit],
                    ['End Commit', selected.endCommit],
                  ].map(([k, v]) => (
                    <div key={k} className={styles.factRow}>
                      <span className={styles.detailLabel}>{k}</span>
                      <span className={styles.detailValue}>{v}</span>
                    </div>
                  ))}
                </div>

                <div className={styles.detailSection}>
                  <p className={styles.detailHeading}>Summary</p>
                  <p className={styles.detailBody}>{selected.summary}</p>
                </div>

                {selected.nextTask && (
                  <div className={styles.detailSection}>
                    <p className={styles.detailHeading}>Next Task</p>
                    <p className={styles.nextTask}>{selected.nextTask}</p>
                  </div>
                )}

                {selected.memo && (
                  <div className={styles.memoSection}>
                    <p className={styles.detailHeading}>Memo</p>
                    <p className={styles.detailBody}>{selected.memo}</p>
                  </div>
                )}
              </Card>

              <Card className={styles.detailCard}>
                <p className={styles.detailSectionTitle}>Changed Files</p>
                <div className={styles.itemList}>
                  {selected.changedFiles.map((f) => (
                    <div key={f.path} className={styles.fileRow}>
                      <ChangeBadge type={f.type} />
                      <span className={styles.fileText}>{f.path}</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className={styles.detailCard}>
                <p className={styles.detailSectionTitle}>Commits</p>
                <div className={styles.itemList}>
                  {selected.commits.map((c) => (
                    <p key={c} className={styles.fileText}>{c}</p>
                  ))}
                </div>
              </Card>

              <button
                onClick={() => navigate('/code-map')}
                className={styles.codeMapButton}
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
