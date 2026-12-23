import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../../app/store";
import type { PlanItem, PlanVersion } from "../../../../shared/types/plan";
import {
  createPlanItem,
  deletePlanItem,
  updatePlanItem,
  updatePlanItems,
  updatePlanVersion,
} from "../../../../features/plans/planSlice";
import { DragHandle } from "../../../../shared/components/dnd/DragHandle/DragHandle";
import { useDragSort } from "../../../../shared/hooks/useDragSort";
import { Icon } from "../../../../shared/components/ui";
import styles from "./MilestoneGroup.module.css";

type MilestoneGroupProps = {
  projectId: string;
  version: PlanVersion;
  items: PlanItem[];
};

/**
 * 기능은 완료인지 아닌지 두 상태로만 다룬다.
 * 예전 데이터에 남아 있는 in_progress 는 아직 완료가 아닌 것으로 본다.
 */
const isDone = (item: PlanItem) => item.status === "completed";

/** 마일스톤은 안의 기능이 모두 완료되면 완료다. 따로 저장하지 않는다. */
function isMilestoneDone(items: PlanItem[]): boolean {
  return items.length > 0 && items.every(isDone);
}

function MilestoneGroup({ projectId, version, items }: MilestoneGroupProps) {
  const dispatch = useDispatch<AppDispatch>();
  const done = isMilestoneDone(items);
  const completed = items.filter(isDone).length;
  const percent =
    items.length === 0 ? 0 : Math.round((completed / items.length) * 100);

  // 완료된 마일스톤은 접은 채로 시작한다.
  const [open, setOpen] = useState(!done);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [drafts, setDrafts] = useState<PlanItem[]>(items);
  const [versionDraft, setVersionDraft] = useState(version);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (!editing) {
      setDrafts(items);
      setVersionDraft(version);
      setDeleteError("");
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

  /**
   * 수정 중에는 화면이 drafts 를 그리고, drafts 는 수정이 끝날 때만 items 로 동기화된다.
   * 그래서 서버에서 지운 뒤 drafts 에서도 빼지 않으면 지운 줄이 화면에 남는다.
   */
  const removeItem = async (item: PlanItem) => {
    setDeleteError("");
    try {
      await dispatch(
        deletePlanItem({ projectId, itemId: item.id }),
      ).unwrap();
      setDrafts((current) => current.filter((draft) => draft.id !== item.id));
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "";
      setDeleteError(
        message.replace(
          /^Error invoking remote method '[^']+': (Error: )?/,
          "",
        ) || "기능을 지우지 못했어요.",
      );
    }
  };

  const toggleItem = async (item: PlanItem) => {
    await dispatch(
      updatePlanItem({
        ...item,
        projectId,
        status: isDone(item) ? "planned" : "completed",
      }),
    ).unwrap();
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
          {deleteError && (
            <p className={styles.deleteError} role="alert">
              {deleteError}
            </p>
          )}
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
          <span className={done ? styles.versionDone : styles.version}>
            {version.version}
          </span>
          <span className={done ? styles.nameDone : styles.name}>
            {version.name}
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
            <span>
              {completed} / {items.length}
            </span>
            <span>{version.targetDate ?? "미정"}</span>
          </span>
        </div>
      )}

      {(open || editing) && (
        <>
          <div className={styles.track}>
            <div className={styles.fill} style={{ width: `${percent}%` }} />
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
                      onClick={() => void removeItem(item)}
                    >
                      <Icon name="x" size={13} />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className={styles.checkRow}
                    aria-pressed={isDone(item)}
                    onClick={() => void toggleItem(item)}
                  >
                    <span
                      aria-hidden="true"
                      className={isDone(item) ? styles.boxDone : styles.box}
                    >
                      {isDone(item) && <Icon name="check" size={9} />}
                    </span>
                    <span
                      className={isDone(item) ? styles.itemDone : styles.item}
                    >
                      {item.name}
                    </span>
                  </button>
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
