import styles from './ErrorLogPage.module.css';
import { ERRORS } from '../../shared/data/mockData';
import { Card, Icon } from '../../shared/components/ui';

function ErrorLogPage() {
  return (
    <div className={styles.page}>
      <div className={styles.div}>
        <h1 className={styles.heading}>Error Log</h1>
        <button className={styles.button}>
          <Icon name="plus" size={13} /> New
        </button>
      </div>
      <div className={styles.div2}>
        {ERRORS.map((e) => (
          <Card key={e.id} className={styles.card}>
            <div className={styles.div3}>
              <span className={styles.label}>{e.title}</span>
              <span className={styles.label2}>
                Solved {e.solvedAt}
              </span>
            </div>
            <p className={styles.text}>{e.description}</p>
            <div className={styles.div4}>
              <p className={styles.text2}>Solution</p>
              <p className={styles.text3}>{e.solution}</p>
            </div>
            <div className={styles.div5}>
              {e.tags.map((t) => (
                <span key={t} className={styles.label3}>{t}</span>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default ErrorLogPage;
