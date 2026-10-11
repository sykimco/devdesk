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
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Code Map</h1>
        <div className={styles.toolbar}>
          <div className={styles.searchField}>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search class..."
              className={styles.searchInput}
            />
            <span className={styles.searchIcon}>
              <Icon name="search" size={12} />
            </span>
          </div>
          <div className={styles.tabGroup}>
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
        <div className={styles.impactLayout}>
          <div className={styles.targetColumn}>
            <SectionHeader title="Select Target Node" />
            <div className={styles.nodeList}>
              {CODE_NODES.map((n) => (
                <Card
                  key={n.id}
                  className={[styles.nodeItem, impactTarget === n.id ? styles.selectedNode : ''].filter(Boolean).join(' ')}
                  onClick={() => setImpactTarget(impactTarget === n.id ? null : n.id)}
                >
                  <Badge type={n.type} />
                  <span className={styles.nodeName}>{n.name}</span>
                </Card>
              ))}
            </div>
          </div>

          <div className={styles.resultsColumn}>
            <SectionHeader title="Potentially Affected" />
            {impactTarget ? (
              <div>
                <Card className={styles.targetCard}>
                  <p className={styles.targetLabel}>Target</p>
                  <p className={styles.targetName}>{CODE_NODES.find((n) => n.id === impactTarget)?.name}</p>
                </Card>
                <div className={styles.impactList}>
                  {impactIds.length > 0 ? (
                    impactIds.map((id) => {
                      const node = CODE_NODES.find((n) => n.id === id)!;
                      return (
                        <Card key={id} className={styles.impactedNode}>
                          <Badge type={node.type} />
                          <span className={styles.nodeName}>{node.name}</span>
                          <span className={styles.impactHint}>potentially affected</span>
                        </Card>
                      );
                    })
                  ) : (
                    <EmptyState message="No dependents found" />
                  )}
                </div>
                <p className={styles.impactDisclaimer}>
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
