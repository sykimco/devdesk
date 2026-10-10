import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { PROJECTS, TODOS, ERRORS, CODE_NODES } from '../../shared/data/mockData';
import { Card, EmptyState, Icon } from '../../shared/components/ui';

function SearchPage() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const results = query.length >= 2
    ? [
        ...PROJECTS.filter((p) => p.name.toLowerCase().includes(query.toLowerCase())).map((p) => ({
          type: 'project' as const, id: p.id, title: p.name, subtitle: p.projectPath, href: `/projects/${p.id}`,
        })),
        ...TODOS.filter((t) => t.text.toLowerCase().includes(query.toLowerCase())).map((t) => ({
          type: 'todo' as const, id: t.id, title: t.text, subtitle: t.createdAt, href: '/todo',
        })),
        ...ERRORS.filter((e) => e.title.toLowerCase().includes(query.toLowerCase())).map((e) => ({
          type: 'error' as const, id: e.id, title: e.title, subtitle: e.solvedAt, href: '/error-log',
        })),
        ...CODE_NODES.filter((n) => n.name.toLowerCase().includes(query.toLowerCase())).map((n) => ({
          type: 'node' as const, id: n.id, title: n.name, subtitle: n.path, href: '/code-map',
        })),
      ]
    : [];

  const TYPE_LABELS: Record<string, string> = { project: 'Project', todo: 'TODO', error: 'Error', node: 'Code Node' };

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="font-mono text-lg font-semibold text-zinc-100 mb-5">Search</h1>
      <div className="relative mb-5">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects, todos, errors, classes..."
          className="w-full font-mono text-sm bg-[#111116] border border-[#1f1f24] rounded px-4 py-2.5 pr-10 text-zinc-300 placeholder-zinc-700 focus:outline-none focus:border-[#3b82f655]"
          autoFocus
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-700">
          <Icon name="search" size={14} />
        </span>
      </div>
      {results.length > 0 ? (
        <div className="space-y-1.5">
          {results.map((r) => (
            <Card
              key={`${r.type}-${r.id}`}
              className="flex items-center gap-3 px-4 py-3 cursor-pointer"
              onClick={() => navigate(r.href)}
            >
              <span className="font-mono text-[9px] px-1.5 py-0.5 bg-[#18181b] text-zinc-500 rounded border border-[#2a2a30] shrink-0">
                {TYPE_LABELS[r.type]}
              </span>
              <span className="text-sm text-zinc-200 flex-1">{r.title}</span>
              <span className="font-mono text-[10px] text-zinc-600 truncate max-w-40">{r.subtitle}</span>
            </Card>
          ))}
        </div>
      ) : query.length >= 2 ? (
        <EmptyState message="No results" />
      ) : (
        <p className="font-mono text-xs text-zinc-700">Type at least 2 characters to search</p>
      )}
    </div>
  );
}

export default SearchPage;
