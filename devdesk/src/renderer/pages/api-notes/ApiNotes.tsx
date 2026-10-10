import type { ApiNote } from '../../shared/types/models';
import { useState } from 'react';
import { API_NOTES } from '../../shared/data/mockData';
import { Card, MethodBadge, EmptyState, Icon } from '../../shared/components/ui';

function ApiNotesPage() {
  const [selected, setSelected] = useState<ApiNote | null>(API_NOTES[0]);

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-mono text-lg font-semibold text-zinc-100">API Notes</h1>
        <button className="flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded bg-[#3b82f610] text-[#3b82f6] border border-[#3b82f633] hover:bg-[#3b82f620]">
          <Icon name="plus" size={13} /> New
        </button>
      </div>
      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-2 space-y-1.5">
          {API_NOTES.map((a) => (
            <Card
              key={a.id}
              className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer ${selected?.id === a.id ? 'border-[#3b82f633]' : ''}`}
              onClick={() => setSelected(a)}
            >
              <MethodBadge method={a.method} />
              <div className="min-w-0">
                <p className="text-xs text-zinc-300 font-medium truncate">{a.name}</p>
                <p className="font-mono text-[10px] text-zinc-600 truncate">{a.endpoint}</p>
              </div>
            </Card>
          ))}
        </div>
        <div className="col-span-3">
          {selected ? (
            <Card className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <MethodBadge method={selected.method} />
                <span className="font-mono text-sm text-zinc-200">{selected.endpoint}</span>
              </div>
              <p className="text-xs text-zinc-400 mb-4 leading-relaxed">{selected.description}</p>
              {selected.body && (
                <div className="mb-3">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Request Body</p>
                  <pre className="font-mono text-[11px] bg-[#0a0a0c] border border-[#1f1f24] rounded p-3 text-zinc-400 overflow-x-auto">{selected.body}</pre>
                </div>
              )}
              {selected.response && (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Response</p>
                  <pre className="font-mono text-[11px] bg-[#0a0a0c] border border-[#1f1f24] rounded p-3 text-[#4ade80] overflow-x-auto">{selected.response}</pre>
                </div>
              )}
            </Card>
          ) : (
            <EmptyState message="Select an API entry" />
          )}
        </div>
      </div>
    </div>
  );
}

export default ApiNotesPage;
