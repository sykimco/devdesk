import { useState } from "react";
import { useParams } from "react-router-dom";
import { TODOS } from "../../shared/data/mockData";
import type { Todo } from "../../shared/types/models";
import styles from "./TodoPage.module.css";

type Props = { projectId?: string };
type Status = "진행 중" | "대기" | "완료";
const details: Record<
  string,
  { description: string; milestone: string; status: Status; due: string }
> = {
  t1: {
    description: "독 상태의 지속 피해 및 중첩 처리",
    milestone: "v1.0 · 전투 시스템",
    status: "진행 중",
    due: "10.30",
  },
  t2: {
    description: "수면 상태 적용 및 해제 로직",
    milestone: "v1.0 · 전투 시스템",
    status: "대기",
    due: "11.02",
  },
  t3: {
    description: "전투 상태 전이 단위 테스트",
    milestone: "v1.0 · 전투 시스템",
    status: "진행 중",
    due: "11.05",
  },
};

function TodoPage({ projectId }: Props) {
  const { id } = useParams<{ id: string }>();
  const currentProjectId = projectId ?? id;
  const [todos, setTodos] = useState<Todo[]>(TODOS);
  const [newText, setNewText] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("전체 상태");
  const [sort, setSort] = useState("우선순위 순");

  if (!currentProjectId)
    return <p className={styles.error}>프로젝트를 찾을 수 없습니다.</p>;

  const getStatus = (todo: Todo): Status =>
    todo.done ? "완료" : (details[todo.id]?.status ?? "대기");
  const projectTodos = todos.filter(
    (todo) => todo.projectId === currentProjectId,
  );
  const visibleTodos = projectTodos.filter(
    (todo) =>
      todo.text.toLowerCase().includes(search.toLowerCase()) &&
      (statusFilter === "전체 상태" || getStatus(todo) === statusFilter),
  );
  if (sort === "우선순위 순") {
    const order = { high: 0, medium: 1, low: 2 };
    visibleTodos.sort((a, b) => order[a.priority] - order[b.priority]);
  }
  const completed = projectTodos.filter((todo) => todo.done).length;
  const inProgress = projectTodos.filter(
    (todo) => getStatus(todo) === "진행 중",
  ).length;

  const add = () => {
    const text = newText.trim();
    if (!text) return;
    setTodos((previous) => [
      {
        id: `t${Date.now()}`,
        projectId: currentProjectId,
        text,
        done: false,
        priority: "medium",
        createdAt: new Date().toISOString().slice(0, 10),
      },
      ...previous,
    ]);
    setNewText("");
  };
  const toggle = (todoId: string) => {
    setTodos((previous) =>
      previous.map((todo) =>
        todo.id === todoId ? { ...todo, done: !todo.done } : todo,
      ),
    );
  };

  return (
    <section className={styles.page}>
      <div className={styles.heading}>
        <div>
          <h2 className={styles.title}>TODO</h2>
          <p className={styles.subtitle}>
            프로젝트 작업을 관리하고 핵심 기능과 연결하세요.
          </p>
        </div>
      </div>

      <div className={styles.summary}>
        {[
          ["전체 작업", projectTodos.length],
          ["진행 중", inProgress],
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
          <option>진행 중</option>
          <option>완료</option>
        </select>
        <select
          className={styles.select}
          aria-label="마일스톤 필터"
          defaultValue="전체 마일스톤"
        >
          <option>전체 마일스톤</option>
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
            if (event.key === "Enter") add();
          }}
          placeholder="새 작업 입력..."
          aria-label="새 TODO"
        />
        <button onClick={add}>추가</button>
      </div>

      <div className={styles.tableScroll}>
        <div className={styles.table}>
          <div className={`${styles.row} ${styles.tableHeader}`}>
            <span>작업명</span>
            <span>연결된 핵심 기능</span>
            <span className={styles.statusColumn}>상태</span>
            <span>우선순위</span>
            <span>마감일</span>
          </div>
          {visibleTodos.map((todo) => {
            const detail = details[todo.id];
            const status = getStatus(todo);
            return (
              <div className={styles.row} key={todo.id}>
                <label className={styles.taskCell}>
                  <input
                    type="checkbox"
                    checked={todo.done}
                    onChange={() => toggle(todo.id)}
                  />
                  <span>
                    <strong
                      className={todo.done ? styles.completed : undefined}
                    >
                      {todo.text}
                    </strong>
                    <small>{detail?.description ?? "새로 추가한 작업"}</small>
                  </span>
                </label>
                <span className={styles.milestone}>
                  {detail?.milestone ?? "—"}
                </span>
                <span className={styles.statusColumn}>
                  <span
                    className={`${styles.badge} ${status === "완료" ? styles.done : status === "진행 중" ? styles.active : styles.waiting}`}
                  >
                    {status}
                  </span>
                </span>
                <span className={`${styles.badge} ${styles[todo.priority]}`}>
                  {todo.priority === "high"
                    ? "높음"
                    : todo.priority === "medium"
                      ? "보통"
                      : "낮음"}
                </span>
                <span className={styles.due}>{detail?.due ?? "—"}</span>
              </div>
            );
          })}
          {visibleTodos.length === 0 && (
            <p className={styles.empty}>표시할 TODO가 없습니다.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default TodoPage;
