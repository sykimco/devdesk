import styles from './ErrorLogPage.module.css';
import { ERRORS } from '../../shared/data/mockData';
import { Card, Icon } from '../../shared/components/ui';

function ErrorLogPage() {
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Error Log</h1>
        <button className={styles.newErrorButton}>
          <Icon name="plus" size={13} /> New
        </button>
      </div>
      <div className={styles.errorList}>
        {ERRORS.map((e) => (
          <Card key={e.id} className={styles.errorCard}>
            <div className={styles.errorHeader}>
              <span className={styles.errorTitle}>{e.title}</span>
              <span className={styles.solvedAt}>
                Solved {e.solvedAt}
              </span>
            </div>
            <p className={styles.description}>{e.description}</p>
            <div className={styles.solutionPanel}>
              <p className={styles.solutionLabel}>Solution</p>
              <p className={styles.solutionText}>{e.solution}</p>
            </div>
            <div className={styles.tagList}>
              {e.tags.map((t) => (
                <span key={t} className={styles.tag}>{t}</span>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default ErrorLogPage;
