import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import type { TodoRecord } from "../../../main/database/projectRepository";
import styles from "./TodoPage.module.css";
import { AddRowButton } from "../../shared/components/button/AddRowButton/AddRowButton";
import { SaveButton } from "../../shared/components/button/SaveButton/SaveButton";
import { Icon } from "../../shared/components/ui";

type Props = { projectId?: string };

function TodoPage({ projectId }: Props) {
  const { id } = useParams<{ id: string }>();
  const currentProjectId = projectId ?? id;
  const [todos, setTodos] = useState<TodoRecord[]>([]);
  const [newText, setNewText] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("전체 상태");
  const [sort, setSort] = useState("최신순");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!currentProjectId) {
      setLoading(false);
      return;
    }
    let active = true;
    setTodos([]);
    setNewText("");
    setIsAdding(false);
    setEditingId(null);
    setError("");
    setLoading(true);
    window.devdesk.todos.list(currentProjectId).then(
      (records) => {
        if (active) {
          setTodos(records);
          setLoading(false);
        }
      },
      (reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error
              ? reason.message
              : "TODO를 불러오지 못했습니다.",
          );
          setLoading(false);
        }
      },
    );
    return () => {
      active = false;
    };
  }, [currentProjectId]);

  if (!currentProjectId)
    return <p className={styles.error}>프로젝트를 찾을 수 없습니다.</p>;

  const visibleTodos = todos.filter(
    (todo) =>
      todo.text.toLowerCase().includes(search.toLowerCase()) &&
      (statusFilter === "전체 상태" ||
        (statusFilter === "완료" ? todo.done : !todo.done)),
  );
  if (sort === "오래된 순") visibleTodos.reverse();
  const completed = todos.filter((todo) => todo.done).length;

  const add = async () => {
    const text = newText.trim();
    if (!text || saving) return;
    setSaving(true);
    setError("");
    try {
      await window.devdesk.todos.create({ projectId: currentProjectId, text });
      setTodos(await window.devdesk.todos.list(currentProjectId));
      setNewText("");
      setIsAdding(false);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "TODO를 저장하지 못했습니다.",
      );
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (todo: TodoRecord) => {
    setError("");
    try {
      await window.devdesk.todos.setDone(currentProjectId, todo.id, !todo.done);
      setTodos(await window.devdesk.todos.list(currentProjectId));
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "TODO 상태를 변경하지 못했습니다.",
      );
    }
  };

  const startEdit = (todo: TodoRecord) => {
    setIsAdding(false);
    setEditingId(todo.id);
    setEditingText(todo.text);
    setError("");
  };

  const saveEdit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = editingText.trim();
    if (!editingId || !text || saving) return;
    setSaving(true);
    setError("");
    try {
      await window.devdesk.todos.updateText(currentProjectId, editingId, text);
      setTodos(await window.devdesk.todos.list(currentProjectId));
      setEditingId(null);
      setEditingText("");
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "TODO를 수정하지 못했습니다.",
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (todo: TodoRecord) => {
    if (!window.confirm(`"${todo.text}" TODO를 삭제할까요?`)) return;
    setDeletingId(todo.id);
    setError("");
    try {
      await window.devdesk.todos.delete(currentProjectId, todo.id);
      setTodos(await window.devdesk.todos.list(currentProjectId));
      if (editingId === todo.id) {
        setEditingId(null);
        setEditingText("");
      }
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "TODO를 삭제하지 못했습니다.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className={styles.page} aria-busy={loading}>
      <div className={styles.heading}>
        <div>
          <h2 className={styles.title}>TODO</h2>
        </div>
      </div>
      <div className={styles.summary}>
        {[
          ["전체 작업", todos.length],
          ["미완료", todos.length - completed],
          ["완료", completed],
        ].map(([label, value]) => (
          <div className={styles.summaryItem} key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className={styles.toolbar}>
        <input
          className={styles.search}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="⌕  TODO 검색..."
          aria-label="TODO 검색"
        />
        <select
          className={styles.select}
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="상태 필터"
        >
          <option>전체 상태</option>
          <option>미완료</option>
          <option>완료</option>
        </select>
        <select
          className={styles.select}
          aria-label="마일스톤 필터"
          defaultValue="마일스톤 미연결"
          disabled
        >
          <option>마일스톤 미연결</option>
        </select>
        <select
          className={styles.select}
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          aria-label="정렬"
        >
          <option>최신순</option>
          <option>오래된 순</option>
        </select>
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <div className={styles.tableScroll}>
        <div className={styles.table}>
          <div className={`${styles.row} ${styles.tableHeader}`}>
            <span>작업명</span>
            <span>연결된 핵심 기능</span>
            <span className={styles.statusColumn}>상태</span>
            <span>등록일</span>
            <span aria-label="삭제" />
          </div>
          {visibleTodos.map((todo) =>
            editingId === todo.id ? (
              <div className={styles.editingRow} key={todo.id}>
                <input
                  className={styles.editCheckbox}
                  type="checkbox"
                  aria-label={`${todo.text} 완료`}
                  checked={todo.done}
                  onChange={() => void toggle(todo)}
                />
                <form
                  className={styles.editForm}
                  onSubmit={(event) => void saveEdit(event)}
                >
                  <input
                    autoFocus
                    aria-label="TODO 내용 수정"
                    required
                    value={editingText}
                    onChange={(event) => setEditingText(event.target.value)}
                    disabled={saving}
                  />
                  <button
                    className={styles.editSaveButton}
                    type="submit"
                    disabled={saving}
                  >
                    {saving ? "저장 중" : "저장"}
                  </button>
                  <button
                    className={styles.editCancelButton}
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setEditingId(null);
                      setEditingText("");
                      setError("");
                    }}
                  >
                    취소
                  </button>
                </form>
              </div>
            ) : (
              <div
                className={styles.row}
                key={todo.id}
                onClick={() => startEdit(todo)}
              >
                <div className={styles.taskCell}>
                  <input
                    type="checkbox"
                    aria-label={`${todo.text} 완료`}
                    checked={todo.done}
                    onChange={() => void toggle(todo)}
                    onClick={(event) => event.stopPropagation()}
                  />
                  <button type="button" className={styles.taskTextButton}>
                    <strong
                      className={todo.done ? styles.completed : undefined}
                    >
                      {todo.text}
                    </strong>
                  </button>
                </div>
                <span className={styles.milestone}>연결 없음</span>
                <span className={styles.statusColumn}>
                  <span
                    className={`${styles.badge} ${todo.done ? styles.done : styles.waiting}`}
                  >
                    {todo.done ? "완료" : "미완료"}
                  </span>
                </span>
                <span className={styles.due}>
                  {todo.createdAt.slice(0, 10)}
                </span>
                <button
                  type="button"
                  className={styles.deleteButton}
                  aria-label={`${todo.text} 삭제`}
                  title="TODO 삭제"
                  disabled={deletingId === todo.id}
                  onClick={(event) => {
                    event.stopPropagation();
                    void remove(todo);
                  }}
                >
                  <Icon name="x" size={14} />
                </button>
              </div>
            ),
          )}
          {isAdding ? (
            <form
              className={styles.addForm}
              onSubmit={(event) => {
                event.preventDefault();
                void add();
              }}
            >
              <input
                autoFocus
                value={newText}
                onChange={(event) => setNewText(event.target.value)}
                placeholder="새 작업 입력..."
                aria-label="새 TODO"
                required
                disabled={saving}
              />
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => {
                  setIsAdding(false);
                  setNewText("");
                }}
                disabled={saving}
              >
                취소
              </button>
              <SaveButton saving={saving} />
            </form>
          ) : (
            <div className={styles.addRow}>
              <AddRowButton
                label="TODO"
                onClick={() => {
                  setError("");
                  setEditingId(null);
                  setIsAdding(true);
                }}
              />
            </div>
          )}

          {loading && <p className={styles.empty}>TODO를 불러오는 중...</p>}
        </div>
      </div>
    </section>
  );
}

export default TodoPage;
