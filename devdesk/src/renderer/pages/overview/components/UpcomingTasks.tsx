import styles from "../OverviewPage.module.css";

const tasks = [
  {
    title: "Poison Damage 구현",
    description: "Poison 상태 지속 데미지 처리 및 스택 로직",
    priority: "High",
    duration: "2h 30m",
  },
  {
    title: "Sleep 상태 구현",
    description: "Sleep 상태 적용 및 해제 로직",
    priority: "Medium",
    duration: "2h 0m",
  },
  {
    title: "BattleService 테스트 작성",
    description: "상태 이상 관련 단위 테스트 추가",
    priority: "Medium",
    duration: "1h 30m",
  },
  {
    title: "상태 이상 이펙트 연출",
    description: "상태 이상 이펙트 재사용 구조 개선",
    priority: "Low",
    duration: "2h 0m",
  },
] as const;

function UpcomingTasks() {
  return (
    <section className={styles.panel} aria-labelledby="upcoming-tasks-title">
      <header className={styles.panelHeading}>
        <div>
          <h2 className={styles.panelTitle} id="upcoming-tasks-title">
            <span className={styles.blueIcon}>▣</span> Upcoming Tasks
          </h2>
          <p className={styles.mutedNote}>다음에 진행할 작업을 확인하세요.</p>
        </div>
        <button type="button" className={styles.textLink}>
          View All →
        </button>
      </header>
      <ul className={styles.taskList}>
        {tasks.map((task) => (
          <li key={task.title}>
            <input type="checkbox" aria-label={`${task.title} 완료`} />
            <div>
              <strong>{task.title}</strong>
              <p>{task.description}</p>
            </div>
            <span
              className={`${styles.priorityPill} ${styles[task.priority.toLowerCase()]}`}
            >
              {task.priority}
            </span>
            <span className={styles.taskDuration}>◷ {task.duration}</span>
            <span className={styles.taskChevron}>›</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default UpcomingTasks;
