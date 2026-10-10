import type { Session } from '../../shared/types/models';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { SESSIONS } from '../../shared/data/mockData';
import { Card, ChangeBadge, Icon, SectionHeader, EmptyState } from '../../shared/components/ui';

function SessionsPage() {
  const navigate = useNavigate();
  const [activeSession, setActiveSession] = useState(false);
  const [selected, setSelected] = useState<Session | null>(null);

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-mono text-lg font-semibold text-zinc-100">Sessions</h1>
        <button
          onClick={() => setActiveSession((v) => !v)}
          className={`flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded border transition-colors ${
            activeSession
              ? 'bg-[#f8717120] text-[#f87171] border-[#f8717133] hover:bg-[#f8717130]'
              : 'bg-[#4ade8015] text-[#4ade80] border-[#4ade8033] hover:bg-[#4ade8025]'
          }`}
        >
          <Icon name={activeSession ? 'stop' : 'play'} size={12} />
          {activeSession ? 'End Session' : 'Start Session'}
        </button>
      </div>

      {activeSession && (
        <Card className="p-4 mb-5 border-[#4ade8033]">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse" />
            <span className="font-mono text-xs text-[#4ade80]">Active Session</span>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {[
              ['Project', 'Ashen Heaven'],
              ['Branch', 'feat/battle-status'],
              ['Start', '16:32'],
              ['Commit', 'e9b14fa'],
            ].map(([k, v]) => (
              <div key={k}>
                <p className="font-mono text-[10px] text-zinc-600 mb-0.5">{k}</p>
                <p className="font-mono text-xs text-zinc-200">{v}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-2 space-y-2">
          <SectionHeader title={`History (${SESSIONS.length})`} />
          {SESSIONS.map((s) => (
            <Card
              key={s.id}
              className={`p-3 cursor-pointer transition-colors ${selected?.id === s.id ? 'border-[#3b82f633]' : ''}`}
              onClick={() => setSelected(s)}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-zinc-200 font-medium">{s.projectName}</span>
                <span className="font-mono text-[10px] text-zinc-600">{s.duration}</span>
              </div>
              <p className="font-mono text-[10px] text-zinc-600 mb-2">{s.startedAt}</p>
              <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2">{s.summary}</p>
            </Card>
          ))}
        </div>

        <div className="col-span-3">
          {selected ? (
            <div className="space-y-4">
              <SectionHeader title="Session Detail" />
              <Card className="p-4">
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 mb-4">
                  {[
                    ['Project', selected.projectName],
                    ['Branch', selected.branch],
                    ['Duration', selected.duration],
                    ['Start', selected.startedAt],
                    ['Start Commit', selected.startCommit],
                    ['End Commit', selected.endCommit],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-center gap-3">
                      <span className="font-mono text-[10px] text-zinc-600 w-24">{k}</span>
                      <span className="font-mono text-xs text-zinc-300">{v}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#1f1f24] pt-3 mb-3">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Summary</p>
                  <p className="text-xs text-zinc-400 leading-relaxed">{selected.summary}</p>
                </div>

                {selected.nextTask && (
                  <div className="border-t border-[#1f1f24] pt-3 mb-3">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Next Task</p>
                    <p className="text-xs text-zinc-400">{selected.nextTask}</p>
                  </div>
                )}

                {selected.memo && (
                  <div className="border-t border-[#1f1f24] pt-3">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Memo</p>
                    <p className="text-xs text-zinc-400 leading-relaxed">{selected.memo}</p>
                  </div>
                )}
              </Card>

              <Card className="p-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-3">Changed Files</p>
                <div className="space-y-1.5">
                  {selected.changedFiles.map((f) => (
                    <div key={f.path} className="flex items-center gap-2.5">
                      <ChangeBadge type={f.type} />
                      <span className="font-mono text-[10px] text-zinc-400">{f.path}</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-3">Commits</p>
                <div className="space-y-1.5">
                  {selected.commits.map((c) => (
                    <p key={c} className="font-mono text-[10px] text-zinc-400">{c}</p>
                  ))}
                </div>
              </Card>

              <button
                onClick={() => navigate('/code-map')}
                className="w-full font-mono text-xs py-2 rounded border border-[#3b82f633] text-[#3b82f6] bg-[#3b82f608] hover:bg-[#3b82f615] transition-colors"
              >
                View Changes on Code Map →
              </button>
            </div>
          ) : (
            <EmptyState message="Select a session" />
          )}
        </div>
      </div>
    </div>
  );
}

export default SessionsPage;
