import styles from './CodeMapPage.module.css';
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
    <div className={styles.div}>
      <div className={styles.div2}>
        <h1 className={styles.heading}>Code Map</h1>
        <div className={styles.div3}>
          <div className={styles.div4}>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search class..."
              className={styles.input}
            />
            <span className={styles.label}>
              <Icon name="search" size={12} />
            </span>
          </div>
          <div className={styles.div5}>
            {(['graph', 'impact'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={[styles.tabButton, tab === t ? styles.activeTab : styles.inactiveTab].filter(Boolean).join(' ')}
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
        <div className={styles.div6}>
          <div className={styles.div7}>
            <SectionHeader title="Select Target Node" />
            <div className={styles.div8}>
              {CODE_NODES.map((n) => (
                <Card
                  key={n.id}
                  className={[styles.nodeItem, impactTarget === n.id ? styles.selectedNode : ''].filter(Boolean).join(' ')}
                  onClick={() => setImpactTarget(impactTarget === n.id ? null : n.id)}
                >
                  <Badge type={n.type} />
                  <span className={styles.label2}>{n.name}</span>
                </Card>
              ))}
            </div>
          </div>

          <div className={styles.div9}>
            <SectionHeader title="Potentially Affected" />
            {impactTarget ? (
              <div>
                <Card className={styles.card}>
                  <p className={styles.text}>Target</p>
                  <p className={styles.text2}>{CODE_NODES.find((n) => n.id === impactTarget)?.name}</p>
                </Card>
                <div className={styles.div10}>
                  {impactIds.length > 0 ? (
                    impactIds.map((id) => {
                      const node = CODE_NODES.find((n) => n.id === id)!;
                      return (
                        <Card key={id} className={styles.card2}>
                          <Badge type={node.type} />
                          <span className={styles.label2}>{node.name}</span>
                          <span className={styles.label3}>potentially affected</span>
                        </Card>
                      );
                    })
                  ) : (
                    <EmptyState message="No dependents found" />
                  )}
                </div>
                <p className={styles.text3}>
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
