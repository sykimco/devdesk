import styles from './TodoPage.module.css';
import { useState } from 'react';
import { TODOS } from '../../shared/data/mockData';
import { Card, PriorityDot } from '../../shared/components/ui';
import { useParams } from 'react-router-dom';

type TodoProps = {
  projectId : string;
}

function TodoPage({projectId}:TodoProps) {
  const {id} = useParams<{id:string}>();
  const currentProjectId = projectId ?? id;


  if(!currentProjectId) {
    return <p>프로젝트를 찾을 수 없습니다.</p>
  }

  const [todos, setTodos] = useState(TODOS);
  const [newText, setNewText] = useState('');

  const visibleTodos = todos.filter(
    (todo) => todo.projectId === currentProjectId
  )

  const group = visibleTodos.filter((todo) => todo.priority === priority);

  const toggle = (id: string) =>
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const add = () => {
    if (!newText.trim()) return;
    setTodos((prev) => [
      { id: `t${Date.now()}`, text: newText, done: false, priority: 'medium', createdAt: '2026-10-01' },
      ...prev,
    ]);
    setNewText('');
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>TODO</h1>

      <div className={styles.addForm}>
        <input
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Add a task..."
          className={styles.todoInput}
        />
        <button
          onClick={add}
          className={styles.addButton}
        >
          Add
        </button>
      </div>

      <div>
        <p>진행바</p>
        <p>78%</p>
        <p>14/18 DONE</p>
      </div>

      <div className={styles.priorityGroups}>
        {['high', 'medium', 'low'].map((priority) => {
          const group = todos.filter((t) => t.priority === priority);
          if (!group.length) return null;
          return (
            <div key={priority}>
              <p className={styles.priorityLabel}>        {priority}
              </p>
              {group.map((t) => (
                <Card key={t.id} className={styles.todoItem}>
                  <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} className={styles.todoCheckbox} />
                  <PriorityDot priority={t.priority} />
                  <span className={[styles.todoText, t.done ? styles.completedTodo : styles.openTodo].filter(Boolean).join(' ')}>{t.text}</span>
                  <span className={styles.createdAt}>{t.createdAt}</span>
                </Card>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TodoPage;
