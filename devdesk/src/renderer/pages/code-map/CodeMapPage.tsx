import { useState } from 'react';
import { CODE_NODES, CODE_EDGES } from '../../shared/data/mockData';
import { Card, Badge, SectionHeader, EmptyState, Icon } from '../../shared/components/ui';
import CodeMapGraph from './components/CodeMapGraph';
import { findImpactedNodeIds } from './findImpactedNodeIds';

function CodeMapPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [impactTarget, setImpactTarget] = useState<string | null>(null);
  const [tab, setTab] = useState<'graph' | 'impact'>('graph');

  const filteredNode = CODE_NODES.find(
    (n) => n.name.toLowerCase() === searchQuery.toLowerCase()
  );

  const impactIds = impactTarget ? findImpactedNodeIds(impactTarget, CODE_EDGES) : [];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-mono text-lg font-semibold text-zinc-100">Code Map</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search class..."
              className="font-mono text-xs bg-[#111116] border border-[#1f1f24] rounded px-3 py-1.5 pr-8 text-zinc-300 placeholder-zinc-700 focus:outline-none focus:border-[#3b82f655] w-48"
            />
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-700">
              <Icon name="search" size={12} />
            </span>
          </div>
          <div className="flex items-center border border-[#1f1f24] rounded overflow-hidden">
            {(['graph', 'impact'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`font-mono text-xs px-3 py-1.5 transition-colors ${
                  tab === t ? 'bg-[#18181b] text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {t === 'graph' ? 'Graph' : 'Potential Impact'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {tab === 'graph' && (
        <CodeMapGraph highlightIds={filteredNode ? [filteredNode.id] : []} />
      )}

      {tab === 'impact' && (
        <div className="grid grid-cols-5 gap-4">
          <div className="col-span-2">
            <SectionHeader title="Select Target Node" />
            <div className="space-y-1.5">
              {CODE_NODES.map((n) => (
                <Card
                  key={n.id}
                  className={`flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors ${impactTarget === n.id ? 'border-[#fbbf2433]' : ''}`}
                  onClick={() => setImpactTarget(impactTarget === n.id ? null : n.id)}
                >
                  <Badge type={n.type} />
                  <span className="font-mono text-xs text-zinc-300">{n.name}</span>
                </Card>
              ))}
            </div>
          </div>

          <div className="col-span-3">
            <SectionHeader title="Potentially Affected" />
            {impactTarget ? (
              <div>
                <Card className="p-3 mb-3 border-[#fbbf2433]">
                  <p className="font-mono text-[10px] text-[#fbbf24] mb-1">Target</p>
                  <p className="font-mono text-sm text-zinc-100">{CODE_NODES.find((n) => n.id === impactTarget)?.name}</p>
                </Card>
                <div className="space-y-1">
                  {impactIds.length > 0 ? (
                    impactIds.map((id) => {
                      const node = CODE_NODES.find((n) => n.id === id)!;
                      return (
                        <Card key={id} className="flex items-center gap-3 px-3 py-2">
                          <Badge type={node.type} />
                          <span className="font-mono text-xs text-zinc-300">{node.name}</span>
                          <span className="font-mono text-[9px] text-zinc-600 ml-auto">potentially affected</span>
                        </Card>
                      );
                    })
                  ) : (
                    <EmptyState message="No dependents found" />
                  )}
                </div>
                <p className="font-mono text-[9px] text-zinc-700 mt-3 leading-relaxed">
                  ⚠ This shows dependency-based potential impact only — not actual compile errors.
                </p>
              </div>
            ) : (
              <EmptyState message="Select a node to analyze" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default CodeMapPage;
