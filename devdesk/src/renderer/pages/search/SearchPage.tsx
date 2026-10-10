import styles from './SearchPage.module.css';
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
    <div className={styles.page}>
      <h1 className={styles.heading}>Search</h1>
      <div className={styles.div}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects, todos, errors, classes..."
          className={styles.input}
          autoFocus
        />
        <span className={styles.label}>
          <Icon name="search" size={14} />
        </span>
      </div>
      {results.length > 0 ? (
        <div className={styles.div2}>
          {results.map((r) => (
            <Card
              key={`${r.type}-${r.id}`}
              className={styles.card}
              onClick={() => navigate(r.href)}
            >
              <span className={styles.label2}>
                {TYPE_LABELS[r.type]}
              </span>
              <span className={styles.label3}>{r.title}</span>
              <span className={styles.label4}>{r.subtitle}</span>
            </Card>
          ))}
        </div>
      ) : query.length >= 2 ? (
        <EmptyState message="No results" />
      ) : (
        <p className={styles.text}>Type at least 2 characters to search</p>
      )}
    </div>
  );
}

export default SearchPage;
