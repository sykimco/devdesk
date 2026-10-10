import { ERRORS } from '../../shared/data/mockData';
import { Card, Icon } from '../../shared/components/ui';

function ErrorLogPage() {
  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-mono text-lg font-semibold text-zinc-100">Error Log</h1>
        <button className="flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded bg-[#3b82f610] text-[#3b82f6] border border-[#3b82f633] hover:bg-[#3b82f620]">
          <Icon name="plus" size={13} /> New
        </button>
      </div>
      <div className="space-y-3">
        {ERRORS.map((e) => (
          <Card key={e.id} className="p-4">
            <div className="flex items-start justify-between mb-2">
              <span className="text-sm font-medium text-zinc-100">{e.title}</span>
              <span className="font-mono text-[10px] text-[#4ade80] border border-[#4ade8033] px-1.5 py-0.5 rounded">
                Solved {e.solvedAt}
              </span>
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed mb-3">{e.description}</p>
            <div className="bg-[#0a0a0c] border border-[#1f1f24] rounded p-3 mb-3">
              <p className="font-mono text-[9px] uppercase tracking-widest text-zinc-600 mb-1.5">Solution</p>
              <p className="font-mono text-[11px] text-[#4ade80] leading-relaxed">{e.solution}</p>
            </div>
            <div className="flex flex-wrap gap-1">
              {e.tags.map((t) => (
                <span key={t} className="font-mono text-[9px] px-1.5 py-0.5 bg-[#18181b] text-zinc-500 rounded border border-[#2a2a30]">{t}</span>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default ErrorLogPage;
