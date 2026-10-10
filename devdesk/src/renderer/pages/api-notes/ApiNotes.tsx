import styles from './ApiNotes.module.css';
import type { ApiNote } from '../../shared/types/models';
import { useState } from 'react';
import { API_NOTES } from '../../shared/data/mockData';
import { Card, MethodBadge, EmptyState, Icon } from '../../shared/components/ui';

function ApiNotesPage() {
  const [selected, setSelected] = useState<ApiNote | null>(API_NOTES[0]);

  return (
    <div className={styles.page}>
      <div className={styles.div}>
        <h1 className={styles.heading}>API Notes</h1>
        <button className={styles.button}>
          <Icon name="plus" size={13} /> New
        </button>
      </div>
      <div className={styles.div2}>
        <div className={styles.div3}>
          {API_NOTES.map((a) => (
            <Card
              key={a.id}
              className={[styles.noteItem, selected?.id === a.id ? styles.selectedNote : ''].filter(Boolean).join(' ')}
              onClick={() => setSelected(a)}
            >
              <MethodBadge method={a.method} />
              <div className={styles.div4}>
                <p className={styles.text}>{a.name}</p>
                <p className={styles.text2}>{a.endpoint}</p>
              </div>
            </Card>
          ))}
        </div>
        <div className={styles.div5}>
          {selected ? (
            <Card className={styles.card}>
              <div className={styles.div6}>
                <MethodBadge method={selected.method} />
                <span className={styles.label}>{selected.endpoint}</span>
              </div>
              <p className={styles.text3}>{selected.description}</p>
              {selected.body && (
                <div className={styles.div7}>
                  <p className={styles.text4}>Request Body</p>
                  <pre className={styles.pre}>{selected.body}</pre>
                </div>
              )}
              {selected.response && (
                <div>
                  <p className={styles.text4}>Response</p>
                  <pre className={styles.pre2}>{selected.response}</pre>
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
