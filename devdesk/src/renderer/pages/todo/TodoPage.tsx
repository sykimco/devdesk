import { useState } from 'react';
import { TODOS } from '../../shared/data/mockData';
import { Card, PriorityDot } from '../../shared/components/ui';

function TodoPage() {
  const [todos, setTodos] = useState(TODOS);
  const [newText, setNewText] = useState('');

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
    <div className="p-6 max-w-2xl">
      <h1 className="font-mono text-lg font-semibold text-zinc-100 mb-5">TODO</h1>

      <div className="flex gap-2 mb-5">
        <input
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Add a task..."
          className="flex-1 font-mono text-xs bg-[#111116] border border-[#1f1f24] rounded px-3 py-2 text-zinc-300 placeholder-zinc-700 focus:outline-none focus:border-[#3b82f655]"
        />
        <button
          onClick={add}
          className="font-mono text-xs px-4 py-2 rounded bg-[#3b82f6] text-white hover:bg-[#2563eb] transition-colors"
        >
          Add
        </button>
      </div>

      <div className="space-y-2">
        {['high', 'medium', 'low'].map((priority) => {
          const group = todos.filter((t) => t.priority === priority);
          if (!group.length) return null;
          return (
            <div key={priority}>
              <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-700 mb-2 px-1">{priority}</p>
              {group.map((t) => (
                <Card key={t.id} className="flex items-center gap-3 px-4 py-2.5 mb-1.5">
                  <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} className="accent-[#3b82f6]" />
                  <PriorityDot priority={t.priority} />
                  <span className={`flex-1 text-sm ${t.done ? 'line-through text-zinc-600' : 'text-zinc-300'}`}>{t.text}</span>
                  <span className="font-mono text-[10px] text-zinc-700">{t.createdAt}</span>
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
