import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { TodoRecord } from "../../../main/database/projectRepository";
import styles from "./TodoPage.module.css";

type Props = { projectId?: string };

function TodoPage({ projectId }: Props) {
  const { id } = useParams<{ id: string }>();
  const currentProjectId = projectId ?? id;
  const [todos, setTodos] = useState<TodoRecord[]>([]);
  const [newText, setNewText] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("전체 상태");
  const [sort, setSort] = useState("우선순위 순");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!currentProjectId) {
      setLoading(false);
      return;
    }
    let active = true;
    setTodos([]);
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
  if (sort === "우선순위 순") {
    const order = { high: 0, medium: 1, low: 2 };
    visibleTodos.sort((a, b) => order[a.priority] - order[b.priority]);
  }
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

  return (
    <section className={styles.page} aria-busy={loading}>
      <div className={styles.heading}>
        <div>
          <h2 className={styles.title}>TODO</h2>
          <p className={styles.subtitle}>이 프로젝트의 작업을 관리합니다.</p>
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
          <option>우선순위 순</option>
          <option>입력 순</option>
        </select>
      </div>
      <div className={styles.addForm}>
        <input
          id="new-todo"
          value={newText}
          onChange={(event) => setNewText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") void add();
          }}
          placeholder="새 작업 입력..."
          aria-label="새 TODO"
          disabled={saving}
        />
        <button onClick={() => void add()} disabled={saving}>
          {saving ? "저장 중" : "추가"}
        </button>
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
            <span>우선순위</span>
            <span>등록일</span>
          </div>
          {visibleTodos.map((todo) => (
            <div className={styles.row} key={todo.id}>
              <label className={styles.taskCell}>
                <input
                  type="checkbox"
                  checked={todo.done}
                  onChange={() => void toggle(todo)}
                />
                <span>
                  <strong className={todo.done ? styles.completed : undefined}>
                    {todo.text}
                  </strong>
                </span>
              </label>
              <span className={styles.milestone}>연결 없음</span>
              <span className={styles.statusColumn}>
                <span
                  className={`${styles.badge} ${todo.done ? styles.done : styles.waiting}`}
                >
                  {todo.done ? "완료" : "미완료"}
                </span>
              </span>
              <span className={`${styles.badge} ${styles[todo.priority]}`}>
                {todo.priority === "high"
                  ? "높음"
                  : todo.priority === "medium"
                    ? "보통"
                    : "낮음"}
              </span>
              <span className={styles.due}>{todo.createdAt.slice(0, 10)}</span>
            </div>
          ))}
          {!loading && !error && visibleTodos.length === 0 && (
            <p className={styles.empty}>
              {todos.length === 0
                ? "등록된 TODO가 없습니다."
                : "검색 조건에 맞는 TODO가 없습니다."}
            </p>
          )}
          {loading && <p className={styles.empty}>TODO를 불러오는 중...</p>}
        </div>
      </div>
    </section>
  );
}

export default TodoPage;
