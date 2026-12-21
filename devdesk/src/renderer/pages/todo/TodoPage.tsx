import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import type { TodoRecord } from "../../../main/database/projectRepository";
import styles from "./TodoPage.module.css";
import { AddRowButton } from "../../shared/components/button/AddRowButton/AddRowButton";
import { SaveButton } from "../../shared/components/button/SaveButton/SaveButton";
import { Icon } from "../../shared/components/ui";
import { InlineLoading } from "../../shared/components/Spinner/Spinner";

type Props = { projectId?: string };

function TodoPage({ projectId }: Props) {
  const { id } = useParams<{ id: string }>();
  const currentProjectId = projectId ?? id;
  const [todos, setTodos] = useState<TodoRecord[]>([]);
  const [newText, setNewText] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [showCompleted, setShowCompleted] = useState(true);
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

  // DB 는 최신순으로 주므로 등록순으로 뒤집는다. 추가해도 기존 항목이 밀리지 않는다.
  const ordered = todos.slice().reverse();
  const openTodos = ordered.filter((todo) => !todo.done);
  const doneTodos = ordered.filter((todo) => todo.done);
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

  const renderRow = (todo: TodoRecord) =>
    editingId === todo.id ? (
      <li className={styles.editingRow} key={todo.id}>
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
          <SaveButton saving={saving} />
          <button
            className={styles.cancelButton}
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
      </li>
    ) : (
      <li className={styles.row} key={todo.id}>
        <input
          type="checkbox"
          className={styles.checkbox}
          aria-label={`${todo.text} 완료`}
          checked={todo.done}
          onChange={() => void toggle(todo)}
        />
        <span className={todo.done ? styles.textDone : styles.text}>
          {todo.text}
        </span>
        <button
          type="button"
          className={styles.rowAction}
          aria-label={`${todo.text} 수정`}
          onClick={() => startEdit(todo)}
        >
          <Icon name="pencil" size={13} />
        </button>
        <button
          type="button"
          className={styles.rowAction}
          aria-label={`${todo.text} 삭제`}
          disabled={deletingId === todo.id}
          onClick={() => void remove(todo)}
        >
          <Icon name="x" size={13} />
        </button>
        <span className={styles.date}>{todo.createdAt.slice(0, 10)}</span>
      </li>
    );

  return (
    <section className={styles.page} aria-busy={loading}>
      <div className={styles.statRow}>
        <div>
          <p className={styles.statLabel}>Open</p>
          <p className={styles.statValue}>{todos.length - completed}</p>
          <p className={styles.statSub}>개 남음</p>
        </div>
        <div>
          <p className={styles.statLabel}>Done</p>
          <p className={styles.statValue}>{completed}</p>
          <p className={styles.statSub}>전체 {todos.length}개 중</p>
        </div>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <div className={styles.block}>
        <ul className={styles.list}>
          {openTodos.map(renderRow)}
          {!loading && openTodos.length === 0 && (
            <li className={styles.empty}>남은 할 일이 없습니다.</li>
          )}
        </ul>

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
              placeholder="새 작업 입력"
              aria-label="새 TODO"
              required
              disabled={saving}
            />
            <SaveButton saving={saving} />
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
          </form>
        ) : (
          <div className={styles.addRow}>
            <AddRowButton
              label="TODO 추가"
              onClick={() => {
                setError("");
                setEditingId(null);
                setIsAdding(true);
              }}
            />
          </div>
        )}
      </div>

      {doneTodos.length > 0 && (
        <div className={styles.blockLast}>
          <button
            type="button"
            className={styles.completedHead}
            aria-expanded={showCompleted}
            onClick={() => setShowCompleted((value) => !value)}
          >
            <Icon
              name={showCompleted ? "chevronDown" : "chevronRight"}
              size={12}
            />
            <span className={styles.completedTitle}>Completed</span>
            <span className={styles.completedCount}>{doneTodos.length}</span>
          </button>
          {showCompleted && (
            <ul className={styles.list}>{doneTodos.map(renderRow)}</ul>
          )}
        </div>
      )}

      {loading && <InlineLoading message="TODO를 불러오는 중이에요" />}
    </section>
  );
}

export default TodoPage;
