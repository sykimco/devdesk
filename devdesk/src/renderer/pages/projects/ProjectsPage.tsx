import { useNavigate } from 'react-router-dom';
import { PROJECTS } from '../../shared/data/mockData';
import { Card, Icon } from '../../shared/components/ui';

function ProjectsPage() {
  const navigate = useNavigate();
  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-mono text-lg font-semibold text-zinc-100">Projects</h1>
        <button onClick={() => navigate('/projects/new')} className="flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded bg-[#3b82f610] text-[#3b82f6] border border-[#3b82f633] hover:bg-[#3b82f620] transition-colors">
          <Icon name="plus" size={13} />
          New Project
        </button>
      </div>
      <div className="space-y-3">
        {PROJECTS.map((p) => (
          <Card key={p.id} className="p-5" onClick={() => navigate(`/projects/${p.id}`)}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-base font-semibold text-zinc-100">{p.name}</span>
                  <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${
                    p.status === 'active'
                      ? 'text-[#4ade80] border-[#4ade8033] bg-[#4ade8010]'
                      : 'text-zinc-600 border-[#2a2a30] bg-[#141417]'
                  }`}>{p.status}</span>
                  <span className="font-mono text-[10px] text-zinc-600 border border-[#1f1f24] px-1.5 py-0.5 rounded">{p.language}</span>
                </div>
                <p className="text-xs text-zinc-500 mb-3 leading-relaxed">{p.description}</p>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-[10px] text-zinc-600">
                    <span className="text-zinc-700">last session</span> {p.lastSession}
                  </span>
                  <span className="font-mono text-[10px] text-[#3b82f6]">{p.branch}</span>
                </div>
              </div>
              <div className="ml-4 text-right">
                <p className="font-mono text-[10px] text-zinc-600 mb-1">next</p>
                <p className="text-xs text-zinc-400">→ {p.nextTask}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default ProjectsPage;
