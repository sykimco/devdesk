import { useNavigate } from 'react-router-dom';
import { CODE_EDGES, CODE_NODES, ERRORS, PROJECTS, SESSIONS, TODOS } from '../../shared/data/mockData';
import type { Project } from '../../shared/types/models';
import { Card, EmptyState, Icon, PriorityDot, SectionHeader, StatTile } from '../../shared/components/ui';

function getProjectProgress(project: Project) {
  const todos = TODOS.filter((todo) => todo.projectId === project.id);
  const completed = todos.filter((todo) => todo.done).length;
  return {
    completed,
    total: todos.length,
    percent: todos.length ? Math.round((completed / todos.length) * 100) : 0,
  };
}

function DashboardPage() {
  const navigate = useNavigate();
  const activeProjects = PROJECTS.filter((project) => project.status === 'active');
  const openTodos = TODOS.filter((todo) => !todo.done).slice(0, 3);
  const focusProject = activeProjects[0];
  const focusTodo = focusProject
    ? TODOS.find((todo) => todo.projectId === focusProject.id && !todo.done)
    : undefined;
  const lastSession = focusProject
    ? SESSIONS.filter((session) => session.projectId === focusProject.id)
        .sort((left, right) => right.startedAt.localeCompare(left.startedAt))[0]
    : undefined;
  const recentSessions = SESSIONS.slice(0, 2);
  const recentError = ERRORS[0];
  const dateLabel = new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'long',
  }).format(new Date());

  return (
    <div className="max-w-7xl space-y-8 p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="mb-1 font-mono text-lg font-semibold text-zinc-100">Dashboard</h1>
          <p className="text-xs text-zinc-500">{dateLabel} · {activeProjects.length} active projects</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/projects/new')}
          className="flex items-center gap-1.5 rounded border border-[#3b82f633] bg-[#3b82f610] px-3 py-1.5 font-mono text-xs text-[#3b82f6] transition-colors hover:bg-[#3b82f620]"
        >
          <Icon name="plus" size={13} /> New Project
        </button>
      </header>

      <section>
        <SectionHeader title="Projects" />
        <div className="grid gap-3 md:grid-cols-2">
          {activeProjects.map((project) => {
            const progress = getProjectProgress(project);
            return (
              <Card key={project.id} className="p-4" onClick={() => navigate(`/projects/${project.id}`)}>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-zinc-100">{project.name}</span>
                  <span className="font-mono text-sm text-[#4ade80]">{progress.percent}%</span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`${project.name} progress`}
                  aria-valuenow={progress.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-1.5 overflow-hidden rounded-full bg-[#2a2a30]"
                >
                  <div className="h-full rounded-full bg-[#4ade80]" style={{ width: `${progress.percent}%` }} />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] text-zinc-500">
                  <span>{progress.completed} / {progress.total} TODOs done</span>
                  <span className="text-[#3b82f6]">{project.branch}</span>
                </div>
              </Card>
            );
          })}
          {activeProjects.length === 0 && <Card><EmptyState message="No active projects" /></Card>}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <section>
          <SectionHeader title="Open TODOs" />
          <Card className="min-h-80 p-4">
            {openTodos.length > 0 ? (
              <div className="space-y-4">
                {openTodos.map((todo) => {
                  const project = PROJECTS.find((item) => item.id === todo.projectId);
                  return (
                    <button
                      key={todo.id}
                      type="button"
                      onClick={() => navigate('/todo')}
                      className="flex w-full items-start gap-3 rounded px-1 py-1 text-left hover:bg-[#18181b]"
                    >
                      <span aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-sm border border-zinc-600" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs text-zinc-200">{todo.text}</span>
                        <span className="mt-1 block font-mono text-[10px] text-zinc-600">{project?.name ?? 'Project'}</span>
                      </span>
                      <PriorityDot priority={todo.priority} />
                    </button>
                  );
                })}
              </div>
            ) : <EmptyState message="All done" />}
          </Card>
        </section>

        <section>
          <SectionHeader title={focusProject ? `${focusProject.name} · Development` : 'Development'} />
          <Card className="space-y-3 p-4">
            <p className="font-mono text-[10px] text-zinc-600">Progress is calculated from TODO status.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Card className="p-3">
                <p className="mb-2 font-mono text-[10px] text-zinc-500">Current TODO</p>
                <p className="text-xs font-medium text-zinc-100">{focusTodo?.text ?? 'No open TODO'}</p>
                <p className="mt-2 font-mono text-[10px] text-[#fbbf24]">{focusTodo ? 'TODO' : 'DONE'}</p>
              </Card>
              <Card className="p-3">
                <p className="mb-2 font-mono text-[10px] text-zinc-500">Last Development</p>
                <p className="font-mono text-xs text-zinc-100">{lastSession?.startedAt ?? 'No session'}</p>
                <p className="mt-2 font-mono text-[10px] text-zinc-500">
                  {lastSession ? `${lastSession.duration} · ${lastSession.changedFiles.length} files changed` : 'No changes recorded'}
                </p>
              </Card>
            </div>
            <Card className="p-3">
              <p className="mb-2 font-mono text-[10px] text-zinc-500">Git</p>
              <p className="font-mono text-xs text-zinc-100">{focusProject?.branch ?? 'No project'}</p>
              <p className="mt-2 font-mono text-[10px] text-zinc-500">
                {lastSession ? `${lastSession.changedFiles.length} files in last sample session` : 'No session data'}
              </p>
            </Card>
            <div className="grid gap-3 sm:grid-cols-2">
              <Card className="p-3">
                <p className="mb-2 font-mono text-[10px] text-zinc-500">Code Analysis</p>
                <p className="font-mono text-xs text-zinc-100">{CODE_NODES.length} nodes · {CODE_EDGES.length} dependencies</p>
                <button type="button" onClick={() => navigate('/code-map')} className="mt-2 font-mono text-[10px] text-[#3b82f6] hover:underline">
                  Open sample Code Map →
                </button>
              </Card>
              <Card className="p-3">
                <p className="mb-2 font-mono text-[10px] text-zinc-500">Data Analysis</p>
                <p className="font-mono text-xs text-zinc-500">No analysis data yet</p>
              </Card>
            </div>
          </Card>
        </section>
      </div>

      <section>
        <SectionHeader title="Overview" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="Active Projects" value={activeProjects.length} accent="#22d3ee" />
          <StatTile label="Open TODOs" value={TODOS.filter((todo) => !todo.done).length} accent="#fbbf24" />
          <StatTile label="Sessions Total" value={SESSIONS.length} accent="#4ade80" />
          <StatTile label="Errors Solved" value={ERRORS.filter((error) => error.solvedAt).length} accent="#a78bfa" />
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <section>
          <SectionHeader title="Recent Sessions" />
          <Card className="divide-y divide-[#1f1f24]">
            {recentSessions.map((session) => (
              <button key={session.id} type="button" onClick={() => navigate('/sessions')} className="block w-full px-3 py-2.5 text-left transition-colors hover:bg-[#141417]">
                <p className="mb-0.5 text-xs font-medium text-zinc-300">{session.projectName}</p>
                <p className="font-mono text-[10px] text-zinc-600">{session.startedAt.split(' ')[0]} · {session.duration}</p>
              </button>
            ))}
          </Card>
        </section>
        <section>
          <SectionHeader title="Latest Error" />
          {recentError && (
            <Card className="p-3">
              <p className="mb-1 text-xs text-zinc-200">{recentError.title}</p>
              <p className="mb-2 font-mono text-[10px] text-zinc-500">Solved {recentError.solvedAt}</p>
              <div className="flex flex-wrap gap-1">
                {recentError.tags.map((tag) => (
                  <span key={tag} className="rounded border border-[#2a2a30] bg-[#18181b] px-1.5 py-0.5 font-mono text-[9px] text-zinc-500">{tag}</span>
                ))}
              </div>
            </Card>
          )}
        </section>
      </div>
    </div>
  );
}

export default DashboardPage;
