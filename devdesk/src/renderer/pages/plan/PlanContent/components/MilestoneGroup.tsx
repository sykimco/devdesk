import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../../app/store";
import type {
  PlanItem,
  PlanStatus,
  PlanVersion,
} from "../../../../shared/types/plan";
import {
  createPlanItem,
  deletePlanItem,
  updatePlanItems,
  updatePlanVersion,
} from "../../../../features/plans/planSlice";
import { DragHandle } from "../../../../shared/components/dnd/DragHandle/DragHandle";
import { useDragSort } from "../../../../shared/hooks/useDragSort";
import { Icon } from "../../../../shared/components/ui";
import styles from "./MilestoneGroup.module.css";

const STATUS_LABELS: Record<PlanStatus, string> = {
  planned: "예정",
  in_progress: "진행 중",
  completed: "완료",
};

type MilestoneGroupProps = {
  projectId: string;
  version: PlanVersion;
  items: PlanItem[];
};

/** 마일스톤 상태는 포함된 기능으로 결정한다. 따로 저장하지 않는다. */
function milestoneStatus(items: PlanItem[]): PlanStatus {
  if (items.length === 0) return "planned";
  if (items.every((item) => item.status === "completed")) return "completed";
  if (items.some((item) => item.status !== "planned")) return "in_progress";
  return "planned";
}

function MilestoneGroup({ projectId, version, items }: MilestoneGroupProps) {
  const dispatch = useDispatch<AppDispatch>();
  const status = milestoneStatus(items);
  const completed = items.filter((item) => item.status === "completed").length;
  const percent =
    items.length === 0 ? 0 : Math.round((completed / items.length) * 100);

  // 완료된 마일스톤은 접은 채로 시작한다.
  const [open, setOpen] = useState(status !== "completed");
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [drafts, setDrafts] = useState<PlanItem[]>(items);
  const [versionDraft, setVersionDraft] = useState(version);

  useEffect(() => {
    if (!editing) {
      setDrafts(items);
      setVersionDraft(version);
    }
  }, [editing, items, version]);

  const { preview, draggingIndex, rowProps } = useDragSort(drafts, setDrafts);

  const save = async () => {
    await dispatch(
      updatePlanVersion({
        ...versionDraft,
        projectId,
        id: version.id,
      }),
    ).unwrap();
    await dispatch(
      updatePlanItems({
        projectId,
        inputs: preview.map((item, index) => ({
          ...item,
          sortOrder: index,
        })),
      }),
    ).unwrap();
    setEditing(false);
  };

  const addItem = async (event: React.FormEvent) => {
    event.preventDefault();
    const name = newName.trim();
    if (!name) return;
    await dispatch(
      createPlanItem({
        projectId,
        versionId: version.id,
        name,
        description: "",
        status: "planned",
        priority: "medium",
        targetDate: null,
        acceptanceCriteria: "",
        sortOrder: items.length,
      }),
    ).unwrap();
    setNewName("");
    setAdding(false);
  };

  const rows = editing ? preview : items;

  return (
    <section className={styles.group}>
      {editing ? (
        <div className={styles.editHead}>
          <input
            className={styles.versionInput}
            aria-label="버전"
            value={versionDraft.version}
            onChange={(event) =>
              setVersionDraft({ ...versionDraft, version: event.target.value })
            }
          />
          <input
            className={styles.nameInput}
            aria-label="마일스톤 이름"
            value={versionDraft.name}
            onChange={(event) =>
              setVersionDraft({ ...versionDraft, name: event.target.value })
            }
          />
          <input
            type="date"
            className={styles.dateInput}
            aria-label="목표 완료일"
            value={versionDraft.targetDate ?? ""}
            onChange={(event) =>
              setVersionDraft({
                ...versionDraft,
                targetDate: event.target.value || null,
              })
            }
          />
          <div className={styles.editActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => setEditing(false)}
            >
              취소
            </button>
            <button
              type="button"
              className={styles.saveButton}
              onClick={() => void save()}
            >
              저장
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.head}>
          <button
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-label={`${version.version} ${open ? "접기" : "펼치기"}`}
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? "chevronDown" : "chevronRight"} size={12} />
          </button>
          <span className={styles.version}>{version.version}</span>
          <span className={styles.name}>{version.name}</span>
          <span className={`${styles.badge} ${styles[status]}`}>
            {STATUS_LABELS[status]}
          </span>
          <button
            type="button"
            className={styles.editButton}
            aria-label={`${version.version} 수정`}
            onClick={() => setEditing(true)}
          >
            <Icon name="pencil" size={13} />
          </button>
          <span className={styles.meta}>
            {completed} / {items.length} · {version.targetDate ?? "미정"}
          </span>
        </div>
      )}

      {(open || editing) && (
        <>
          <div className={styles.track}>
            <div
              className={`${styles.fill} ${styles[status]}`}
              style={{ width: `${percent}%` }}
            />
          </div>

          <ul className={styles.list}>
            {rows.map((item, index) => (
              <li
                key={item.id}
                className={
                  editing && draggingIndex === index
                    ? styles.rowDragging
                    : styles.row
                }
                {...(editing ? rowProps(index) : {})}
              >
                {editing ? (
                  <>
                    <DragHandle label={item.name} />
                    <select
                      className={styles.statusSelect}
                      aria-label={`${item.name} 상태`}
                      value={item.status}
                      onChange={(event) =>
                        setDrafts((current) =>
                          current.map((draft) =>
                            draft.id === item.id
                              ? {
                                  ...draft,
                                  status: event.target.value as PlanStatus,
                                }
                              : draft,
                          ),
                        )
                      }
                    >
                      <option value="planned">예정</option>
                      <option value="in_progress">진행 중</option>
                      <option value="completed">완료</option>
                    </select>
                    <input
                      className={styles.nameInput}
                      aria-label={`${item.name} 이름`}
                      value={item.name}
                      onChange={(event) =>
                        setDrafts((current) =>
                          current.map((draft) =>
                            draft.id === item.id
                              ? { ...draft, name: event.target.value }
                              : draft,
                          ),
                        )
                      }
                    />
                    <button
                      type="button"
                      className={styles.deleteButton}
                      aria-label={`${item.name} 삭제`}
                      onClick={() =>
                        void dispatch(
                          deletePlanItem({ projectId, itemId: item.id }),
                        )
                      }
                    >
                      <Icon name="x" size={13} />
                    </button>
                  </>
                ) : (
                  <>
                    <span
                      aria-hidden="true"
                      className={`${styles.dot} ${styles[item.status]}`}
                    />
                    <span
                      className={
                        item.status === "completed"
                          ? styles.itemDone
                          : styles.item
                      }
                    >
                      {item.name}
                    </span>
                    {item.status === "in_progress" && (
                      <span className={styles.itemMeta}>진행 중</span>
                    )}
                  </>
                )}
              </li>
            ))}

            {!editing && items.length === 0 && (
              <li className={styles.emptyRow}>등록된 기능이 없습니다.</li>
            )}
          </ul>

          {!editing &&
            (adding ? (
              <form
                className={styles.addForm}
                onSubmit={(e) => void addItem(e)}
              >
                <input
                  autoFocus
                  className={styles.nameInput}
                  aria-label="새 기능 이름"
                  placeholder="기능 이름"
                  maxLength={200}
                  value={newName}
                  onChange={(event) => setNewName(event.target.value)}
                />
                <button type="submit" className={styles.saveButton}>
                  추가
                </button>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => {
                    setAdding(false);
                    setNewName("");
                  }}
                >
                  취소
                </button>
              </form>
            ) : (
              <button
                type="button"
                className={styles.addButton}
                onClick={() => setAdding(true)}
              >
                <Icon name="plus" size={11} /> 기능 추가
              </button>
            ))}
        </>
      )}
    </section>
  );
}

export default MilestoneGroup;
