import styles from './ProjectsPage.module.css';
import { useNavigate } from 'react-router-dom';
import { PROJECTS } from '../../shared/data/mockData';
import { Card, Icon } from '../../shared/components/ui';

function ProjectsPage() {
  const navigate = useNavigate();
  return (
    <div className={styles.page}>
      <div className={styles.div}>
        <h1 className={styles.heading}>Projects</h1>
        <button onClick={() => navigate('/projects/new')} className={styles.button}>
          <Icon name="plus" size={13} />
          New Project
        </button>
      </div>
      <div className={styles.div2}>
        {PROJECTS.map((p) => (
          <Card key={p.id} className={styles.card} onClick={() => navigate(`/projects/${p.id}`)}>
            <div className={styles.div3}>
              <div className={styles.div4}>
                <div className={styles.div5}>
                  <span className={styles.label}>{p.name}</span>
                  <span className={[styles.statusBadge, p.status === 'active'
                      ? styles.activeStatus
                      : styles.inactiveStatus].filter(Boolean).join(' ')}>{p.status}</span>
                  <span className={styles.label2}>{p.language}</span>
                </div>
                <p className={styles.text}>{p.description}</p>
                <div className={styles.div6}>
                  <span className={styles.label3}>
                    <span className={styles.label4}>last session</span> {p.lastSession}
                  </span>
                  <span className={styles.label5}>{p.branch}</span>
                </div>
              </div>
              <div className={styles.div7}>
                <p className={styles.text2}>next</p>
                <p className={styles.text3}>→ {p.nextTask}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default ProjectsPage;
