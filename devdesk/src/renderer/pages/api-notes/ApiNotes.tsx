import styles from './ApiNotes.module.css';
import type { ApiNote } from '../../shared/types/models';
import { useState } from 'react';
import { API_NOTES } from '../../shared/data/mockData';
import { Card, MethodBadge, EmptyState, Icon } from '../../shared/components/ui';

function ApiNotesPage() {
  const [selected, setSelected] = useState<ApiNote | null>(API_NOTES[0]);

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>API Notes</h1>
        <button className={styles.newNoteButton}>
          <Icon name="plus" size={13} /> New
        </button>
      </div>
      <div className={styles.notesLayout}>
        <div className={styles.noteList}>
          {API_NOTES.map((a) => (
            <Card
              key={a.id}
              className={[styles.noteItem, selected?.id === a.id ? styles.selectedNote : ''].filter(Boolean).join(' ')}
              onClick={() => setSelected(a)}
            >
              <MethodBadge method={a.method} />
              <div className={styles.noteSummary}>
                <p className={styles.noteName}>{a.name}</p>
                <p className={styles.noteEndpoint}>{a.endpoint}</p>
              </div>
            </Card>
          ))}
        </div>
        <div className={styles.detailPanel}>
          {selected ? (
            <Card className={styles.detailCard}>
              <div className={styles.endpointHeader}>
                <MethodBadge method={selected.method} />
                <span className={styles.endpoint}>{selected.endpoint}</span>
              </div>
              <p className={styles.description}>{selected.description}</p>
              {selected.body && (
                <div className={styles.requestSection}>
                  <p className={styles.codeLabel}>Request Body</p>
                  <pre className={styles.requestCode}>{selected.body}</pre>
                </div>
              )}
              {selected.response && (
                <div>
                  <p className={styles.codeLabel}>Response</p>
                  <pre className={styles.responseCode}>{selected.response}</pre>
                </div>
              )}
            </Card>
          ) : (
            <EmptyState message="Select an API entry" />
          )}
        </div>
      </div>
    </div>
  );
}

export default ApiNotesPage;
