import { useEffect, useState } from "react";
import styles from "./TodayCard.module.css";
import type {
  ProjectRecord,
  TodoRecord,
} from "../../../../main/database/projectRepository";
import {
  Card,
  EmptyState,
  Icon,
  SectionHeader,
} from "../../../shared/components/ui";
import { formatDuration } from "../../../shared/utils/formatDuration";

const MAX_GOAL_MINUTES = 1440;

type TodayCardProps = {
  project?: ProjectRecord;
  isTracking: boolean;
  todaySeconds: number;
  goalMinutes: number;
  lastWorkDate?: string;
  lastWorkSeconds?: number;
  currentTodo?: TodoRecord;
  changedFileCount: number | null;
  onSaveGoal: (minutes: number) => Promise<void>;
};

export default function TodayCard({
  project,
  isTracking,
  todaySeconds,
  goalMinutes,
  lastWorkDate,
  lastWorkSeconds,
  currentTodo,
  changedFileCount,
  onSaveGoal,
}: TodayCardProps) {
  const [editing, setEditing] = useState(false);
  const [hours, setHours] = useState("0");
  const [minutes, setMinutes] = useState("0");

  // 편집을 열 때마다 저장된 값으로 되돌린다.
  useEffect(() => {
    if (editing) {
      setHours(String(Math.floor(goalMinutes / 60)));
      setMinutes(String(goalMinutes % 60));
    }
  }, [editing, goalMinutes]);

  const parsedHours = Number(hours);
  const parsedMinutes = Number(minutes);
  const nextGoal = parsedHours * 60 + parsedMinutes;
  const valid =
    Number.isInteger(parsedHours) &&
    Number.isInteger(parsedMinutes) &&
    parsedHours >= 0 &&
    parsedMinutes >= 0 &&
    parsedMinutes < 60 &&
    nextGoal >= 1 &&
    nextGoal <= MAX_GOAL_MINUTES;

  const goalSeconds = goalMinutes * 60;
  const percent =
    goalSeconds > 0
      ? Math.min(100, Math.round((todaySeconds / goalSeconds) * 100))
      : 0;

  const editButton = (
    <button
      type="button"
      aria-label={editing ? "목표 수정 닫기" : "하루 목표 수정"}
      aria-pressed={editing}
      className={editing ? styles.editButtonOn : styles.editButton}
      onClick={() => setEditing((current) => !current)}
    >
      <Icon name="pencil" size={13} />
    </button>
  );

  const save = async () => {
    if (!valid) return;
    await onSaveGoal(nextGoal);
    setEditing(false);
  };

  if (!project) {
    return (
      <section>
        <SectionHeader title="Today" />
        <EmptyState
          message="표시할 프로젝트가 없습니다."
          hint="New Project에서 프로젝트를 추가하세요."
        />
      </section>
    );
  }

  return (
    <section>
      <SectionHeader title="Today" action={editButton} />
      <Card className={editing ? styles.cardEditing : styles.card}>
        {editing ? (
          <div className={styles.editRow}>
            <p className={styles.editLabel}>하루 목표</p>
            <span className={styles.field}>
              <input
                type="number"
                min={0}
                max={24}
                value={hours}
                aria-label="목표 시간"
                className={valid ? styles.input : styles.inputInvalid}
                onChange={(event) => setHours(event.target.value)}
              />
              <span className={styles.unit}>시간</span>
            </span>
            <span className={styles.field}>
              <input
                type="number"
                min={0}
                max={59}
                value={minutes}
                aria-label="목표 분"
                className={valid ? styles.input : styles.inputInvalid}
                onChange={(event) => setMinutes(event.target.value)}
              />
              <span className={styles.unit}>분</span>
            </span>
            <span className={styles.actions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setEditing(false)}
              >
                취소
              </button>
              <button
                type="button"
                className={valid ? styles.saveButton : styles.saveButtonOff}
                disabled={!valid}
                onClick={() => void save()}
              >
                저장
              </button>
            </span>
            {!valid && (
              <p className={styles.editError}>
                1분에서 24시간 사이로 입력하세요.
              </p>
            )}
          </div>
        ) : (
          <>
            <div className={styles.headline}>
              <span
                className={todaySeconds > 0 ? styles.value : styles.valueIdle}
              >
                {formatDuration(todaySeconds)}
              </span>
              <span className={styles.goal}>
                / {formatDuration(goalSeconds)}
              </span>
              <span className={styles.percent}>{percent}%</span>
            </div>
            <div className={styles.track}>
              <div className={styles.fill} style={{ width: `${percent}%` }} />
            </div>
          </>
        )}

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
                    : "측정한 작업 시간 없음"}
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
        ) : null}
      </Card>
    </section>
  );
}
