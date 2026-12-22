import { useState } from "react";
import styles from "./TodayCard.module.css";
import { Icon } from "../../../shared/components/ui";
import { CollapsibleSection } from "../../../shared/components/CollapsibleSection/CollapsibleSection";
import { formatDuration } from "../../../shared/utils/formatDuration";

const MAX_GOAL_MINUTES = 1440;

type TodayCardProps = {
  /** 오늘 모든 프로젝트에서 일한 시간 */
  todaySeconds: number;
  /** 앱 전체 하루 목표 */
  goalMinutes: number;
  collapsed: boolean;
  onToggle: () => void;
  onSaveGoal: (minutes: number) => Promise<void>;
};

/** 하루 목표와 오늘 전체 작업 시간. 프로젝트별 내용은 아래 섹션들이 맡는다. */
export default function TodayCard({
  todaySeconds,
  goalMinutes,
  collapsed,
  onToggle,
  onSaveGoal,
}: TodayCardProps) {
  const [editing, setEditing] = useState(false);
  const [hours, setHours] = useState("0");
  const [minutes, setMinutes] = useState("0");

  // 편집을 여는 그 자리에서 저장된 값을 넣는다. 파생 값을 useEffect 로 맞추지 않는다.
  const openEditor = () => {
    setHours(String(Math.floor(goalMinutes / 60)));
    setMinutes(String(goalMinutes % 60));
    setEditing(true);
  };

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
      onClick={() => (editing ? setEditing(false) : openEditor())}
    >
      <Icon name="pencil" size={13} />
    </button>
  );

  const save = async () => {
    if (!valid) return;
    await onSaveGoal(nextGoal);
    setEditing(false);
  };

  return (
    <CollapsibleSection
      title="Today"
      summary={`${formatDuration(todaySeconds)} / ${formatDuration(goalSeconds)}`}
      action={editButton}
      collapsed={collapsed}
      onToggle={onToggle}
    >
      <div className={editing ? styles.bodyEditing : styles.body}>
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

      </div>
    </CollapsibleSection>
  );
}
