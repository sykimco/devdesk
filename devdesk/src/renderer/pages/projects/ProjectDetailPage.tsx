import { useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { PROJECTS, SESSIONS, TODOS, API_NOTES, ERRORS } from '../../shared/data/mockData';
import { Card, StatTile, ChangeBadge, PriorityDot, MethodBadge, Icon } from '../../shared/components/ui';
import CodeMapGraph from '../code-map/components/CodeMapGraph';

function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const project = PROJECTS.find((p) => p.id === id) || PROJECTS[0];
  const [tab, setTab] = useState<'overview' | 'todo' | 'api' | 'errors' | 'sessions' | 'codemap'>('overview');

  const projectSessions = SESSIONS.filter((s) => s.projectId === project.id);
  const projectTodos = TODOS.filter((t) => t.projectId === project.id);
  const projectApis = API_NOTES.filter((a) => a.projectId === project.id);
  const projectErrors = ERRORS.filter((e) => e.projectId === project.id);

  const TABS = [
    { key: 'overview', label: 'Overview' },
    { key: 'todo', label: `TODO (${projectTodos.filter((t) => !t.done).length})` },
    { key: 'api', label: 'API Notes' },
    { key: 'errors', label: 'Error Log' },
    { key: 'sessions', label: 'Sessions' },
    { key: 'codemap', label: 'Code Map' },
  ] as const;

  return (
    <div className="p-6 max-w-4xl">
      <button
        onClick={() => navigate('/projects')}
        className="font-mono text-xs text-zinc-600 hover:text-zinc-400 flex items-center gap-1 mb-4 transition-colors"
      >
        ← Projects
      </button>
      <div className="flex items-start justify-between mb-5">
        <div>
          <h1 className="font-mono text-lg font-semibold text-zinc-100 mb-1">{project.name}</h1>
          <p className="text-xs text-zinc-500">{project.projectPath}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-[#3b82f6] border border-[#3b82f633] px-2 py-1 rounded">{project.branch}</span>
          <button
            onClick={() => navigate('/sessions')}
            className="flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded bg-[#3b82f6] text-white hover:bg-[#2563eb] transition-colors"
          >
            <Icon name="play" size={12} />
            Start Session
          </button>
        </div>
      </div>

      <div className="flex items-center gap-0 border-b border-[#1f1f24] mb-5">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`font-mono text-xs px-4 py-2 border-b-2 transition-colors ${
              tab === t.key
                ? 'border-[#3b82f6] text-zinc-100'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-4">
          <Card className="p-4">
            <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Description</p>
            <p className="text-sm text-zinc-300 leading-relaxed">{project.description}</p>
          </Card>
          <div className="grid grid-cols-3 gap-3">
            <StatTile label="Sessions" value={projectSessions.length} accent="#22d3ee" />
            <StatTile label="Open TODOs" value={projectTodos.filter((t) => !t.done).length} accent="#fbbf24" />
            <StatTile label="Errors Solved" value={projectErrors.length} accent="#4ade80" />
          </div>
          {projectSessions[0] && (
            <Card className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-3">Last Session</p>
              <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                {[
                  ['Date', projectSessions[0].startedAt.split(' ')[0]],
                  ['Duration', projectSessions[0].duration],
                  ['Branch', projectSessions[0].branch],
                  ['Commits', projectSessions[0].commits.length.toString()],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center gap-3">
                    <span className="font-mono text-[10px] text-zinc-600 w-20">{k}</span>
                    <span className="font-mono text-xs text-zinc-300">{v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-[#1f1f24]">
                <p className="text-xs text-zinc-400 leading-relaxed">{projectSessions[0].summary}</p>
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === 'sessions' && (
        <div className="space-y-3">
          {projectSessions.map((s) => (
            <Card key={s.id} className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="font-mono text-xs text-zinc-100">{s.startedAt}</span>
                  <span className="font-mono text-[10px] text-zinc-600 ml-3">{s.duration}</span>
                </div>
                <span className="font-mono text-[10px] text-[#3b82f6] border border-[#3b82f633] px-1.5 py-0.5 rounded">{s.branch}</span>
              </div>
              <p className="text-xs text-zinc-400 mb-3 leading-relaxed">{s.summary}</p>
              <div className="space-y-1">
                {s.changedFiles.slice(0, 3).map((f) => (
                  <div key={f.path} className="flex items-center gap-2">
                    <ChangeBadge type={f.type} />
                    <span className="font-mono text-[10px] text-zinc-500">{f.path}</span>
                  </div>
                ))}
              </div>
              {s.nextTask && (
                <p className="font-mono text-[10px] text-zinc-600 mt-3">→ {s.nextTask}</p>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === 'todo' && (
        <div className="space-y-2">
          {projectTodos.map((t) => (
            <Card key={t.id} className="flex items-center gap-3 px-4 py-3">
              <input type="checkbox" defaultChecked={t.done} className="accent-[#3b82f6]" />
              <PriorityDot priority={t.priority} />
              <span className={`flex-1 text-sm ${t.done ? 'line-through text-zinc-600' : 'text-zinc-300'}`}>{t.text}</span>
              <span className="font-mono text-[10px] text-zinc-600">{t.createdAt}</span>
            </Card>
          ))}
        </div>
      )}

      {tab === 'api' && (
        <div className="space-y-3">
          {projectApis.map((a) => (
            <Card key={a.id} className="p-4">
              <div className="flex items-center gap-3 mb-2">
                <MethodBadge method={a.method} />
                <span className="font-mono text-xs text-zinc-300">{a.endpoint}</span>
                <span className="text-xs text-zinc-500 ml-auto">{a.name}</span>
              </div>
              <p className="text-xs text-zinc-500 mb-3">{a.description}</p>
              {a.body && (
                <div className="font-mono text-[10px] bg-[#0a0a0c] border border-[#1f1f24] rounded p-2 text-zinc-400 mb-2 whitespace-pre-wrap">{a.body}</div>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === 'errors' && (
        <div className="space-y-3">
          {projectErrors.map((e) => (
            <Card key={e.id} className="p-4">
              <div className="flex items-start justify-between mb-2">
                <span className="text-sm font-medium text-zinc-100">{e.title}</span>
                <span className="font-mono text-[10px] text-[#4ade80]">Solved {e.solvedAt}</span>
              </div>
              <p className="text-xs text-zinc-500 mb-3 leading-relaxed">{e.description}</p>
              <div className="bg-[#0a0a0c] border border-[#1f1f24] rounded p-2 mb-3">
                <p className="font-mono text-[10px] text-zinc-600 mb-1">Solution</p>
                <p className="font-mono text-[10px] text-[#4ade80]">{e.solution}</p>
              </div>
              <div className="flex gap-1">{e.tags.map((t) => <span key={t} className="font-mono text-[9px] px-1.5 py-0.5 bg-[#18181b] text-zinc-500 rounded border border-[#2a2a30]">{t}</span>)}</div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'codemap' && (
        <div>
          <p className="font-mono text-xs text-zinc-500 mb-4">Showing dependency graph for <span className="text-zinc-300">{project.name}</span></p>
          <CodeMapGraph highlightIds={[]} />
        </div>
      )}
    </div>
  );
}

export default ProjectDetailPage;
