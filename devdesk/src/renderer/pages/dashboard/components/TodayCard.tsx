import styles from "./TodayCard.module.css";
import type {
    ProjectRecord,
    TodoRecord,
} from "../../../../main/database/projectRepository";
import { Card, SectionHeader } from "../../../shared/components/ui";
import { formatDuration } from "../utils/formatDuration";

type TodayCardProps = {
    project?: ProjectRecord;
    isTracking: boolean;
    todaySeconds: number;
    lastWorkDate?: string;
    lastWorkSeconds?: number;
    currentTodo?: TodoRecord;
    changedFileCount: number | null;
};

export default function TodayCard({
    project,
    isTracking,
    todaySeconds,
    lastWorkDate,
    lastWorkSeconds,
    currentTodo,
    changedFileCount,
}: TodayCardProps) {
    const goalSeconds = (project?.dailyGoalMinutes ?? 0) * 60;
    const percent =
        goalSeconds > 0
            ? Math.min(100, Math.round((todaySeconds / goalSeconds) * 100))
            : 0;

    return (
        <section>
            <SectionHeader title="Today" />
            <Card className={styles.card}>
                <div className={styles.headline}>
                    <span
                        className={todaySeconds > 0 ? styles.value : styles.valueIdle}
                    >
                        {formatDuration(todaySeconds)}
                    </span>
                    {goalSeconds > 0 && (
                        <span className={styles.goal}>
                            / {formatDuration(goalSeconds)}
                        </span>
                    )}
                    {goalSeconds > 0 && (
                        <span className={styles.percent}>{percent}%</span>
                    )}
                </div>

                <div className={styles.track}>
                    <div className={styles.fill} style={{ width: `${percent}%` }} />
                </div>

                {project ? (
                    <>
                        <div className={styles.projectRow}>
                            {isTracking && <span className={styles.dot}>●</span>}
                            <span className={styles.projectName}>{project.name}</span>
                            <span className={styles.projectMeta}>
                                {isTracking
                                    ? "추적 중"
                                    : lastWorkDate
                                        ? `마지막 작업 ${lastWorkDate} ${formatDuration(lastWorkSeconds ?? 0)}`
                                        : "기록 없음"}
                            </span>
                        </div>

                        <div className={styles.detailRow}>
                            <span className={styles.todo}>
                                {currentTodo?.text ?? "열린 할 일 없음"}
                            </span>
                            {changedFileCount !== null && changedFileCount > 0 && (
                                <span className={styles.changed}>
                                    변경 {changedFileCount}개 미커밋
                                </span>
                            )}
                        </div>
                    </>
                ) : (
                    <p className={styles.projectMeta}>고정한 프로젝트가 없습니다.</p>
                )}
            </Card>
        </section>
    );
}