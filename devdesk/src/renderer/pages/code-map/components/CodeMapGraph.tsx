import styles from './CodeMapGraph.module.css';
import type { CodeNode } from '../../../shared/types/models';
import { useState } from 'react';
import { CODE_NODES, CODE_EDGES } from '../../../shared/data/mockData';
import { Card, Badge, Icon } from '../../../shared/components/ui';
import { NODE_COLORS } from '../../../styles/palette';

function CodeMapGraph({ highlightIds }: { highlightIds: string[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const selectedNode = CODE_NODES.find((n) => n.id === selected);
  const uses = selected
    ? CODE_EDGES.filter((e) => e.source === selected).map((e) => CODE_NODES.find((n) => n.id === e.target)).filter(Boolean)
    : [];
  const usedBy = selected
    ? CODE_EDGES.filter((e) => e.target === selected).map((e) => CODE_NODES.find((n) => n.id === e.source)).filter(Boolean)
    : [];

  return (
    <div className={styles.graphLayout}>
      <div className={styles.graphColumn}>
        <Card className={styles.graphCard}>
          <svg width="100%" viewBox="0 0 780 500" className={styles.graphCanvas}>
            <defs>
              <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L8,3 z" fill="#2a2a32" />
              </marker>
              <marker id="arrow-highlight" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L8,3 z" fill="#3b82f6" />
              </marker>
            </defs>

            {/* Grid */}
            <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1a1a1f" strokeWidth="0.5" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Edges */}
            {CODE_EDGES.map((edge, i) => {
              const src = CODE_NODES.find((n) => n.id === edge.source)!;
              const tgt = CODE_NODES.find((n) => n.id === edge.target)!;
              const isHighlighted =
                selected === edge.source || selected === edge.target;
              const dx = tgt.x - src.x;
              const dy = tgt.y - src.y;
              const len = Math.sqrt(dx * dx + dy * dy);
              const nx = dx / len;
              const ny = dy / len;
              const x1 = src.x + nx * 52;
              const y1 = src.y + ny * 16;
              const x2 = tgt.x - nx * 52;
              const y2 = tgt.y - ny * 16;

              return (
                <line
                  key={i}
                  x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke={isHighlighted ? '#3b82f6' : '#2a2a32'}
                  strokeWidth={isHighlighted ? 1.5 : 1}
                  markerEnd={isHighlighted ? 'url(#arrow-highlight)' : 'url(#arrow)'}
                  strokeDasharray={edge.relation === 'import' ? '3 3' : undefined}
                  opacity={selected && !isHighlighted ? 0.2 : 1}
                />
              );
            })}

            {/* Nodes */}
            {CODE_NODES.map((node) => {
              const color = NODE_COLORS[node.type];
              const isSelected = selected === node.id;
              const isHighlight = highlightIds.includes(node.id);
              const isConnected = selected
                ? CODE_EDGES.some((e) => (e.source === selected && e.target === node.id) || (e.target === selected && e.source === node.id))
                : false;
              const dim = selected && !isSelected && !isConnected;

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x},${node.y})`}
                  onClick={() => setSelected(isSelected ? null : node.id)}
                  onMouseEnter={() => setHovered(node.id)}
                  onMouseLeave={() => setHovered(null)}
                  className={styles.graphNode}
                  style={{ opacity: dim ? 0.25 : 1 }}
                >
                  <rect
                    x="-52" y="-14"
                    width="104" height="28"
                    rx="4"
                    fill={isSelected ? `${color}25` : '#111116'}
                    stroke={isSelected ? color : isHighlight ? '#fbbf24' : color + '44'}
                    strokeWidth={isSelected ? 1.5 : 1}
                  />
                  {isHighlight && (
                    <text x="40" y="-6" className={styles.highlightMark} fontSize="10" fill="#fbbf24">★</text>
                  )}
                  <text
                    textAnchor="middle"
                    y="5"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fill={isSelected || hovered === node.id ? color : '#a1a1aa'}
                    fontWeight={isSelected ? '600' : '400'}
                  >
                    {node.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </Card>

        {/* Legend */}
        <div className={styles.legend}>
          {Object.entries(NODE_COLORS).slice(0, 5).map(([type, color]) => (
            <div key={type} className={styles.nodeRow}>
              <span className={styles.legendSwatch} style={{ background: color }} />
              <span className={styles.legendName}>{type}</span>
            </div>
          ))}
          <span className={styles.legendHint}>Click node to inspect</span>
        </div>
      </div>

      {/* Node Detail Panel */}
      {selectedNode && (
        <div className={styles.detailPanel}>
          <Card className={styles.detailCard}>
            <div className={styles.detailHeader}>
              <Badge type={selectedNode.type} />
              <button onClick={() => setSelected(null)} className={styles.closeButton}>
                <Icon name="x" size={12} />
              </button>
            </div>
            <p className={styles.nodeName}>{selectedNode.name}</p>
            <p className={styles.nodePath}>{selectedNode.path}</p>
          </Card>

          {uses.length > 0 && (
            <Card className={styles.detailCard}>
              <p className={styles.relationHeading}>Uses</p>
              <div className={styles.relationList}>
                {(uses as CodeNode[]).map((n) => (
                  <div key={n.id} className={styles.nodeRow} onClick={() => setSelected(n.id)}>
                    <span className={styles.relationArrow}>→</span>
                    <span className={styles.relationNodeName} style={{ color: NODE_COLORS[n.type] }}>{n.name}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {usedBy.length > 0 && (
            <Card className={styles.detailCard}>
              <p className={styles.relationHeading}>Used By</p>
              <div className={styles.relationList}>
                {(usedBy as CodeNode[]).map((n) => (
                  <div key={n.id} className={styles.nodeRow} onClick={() => setSelected(n.id)}>
                    <span className={styles.relationArrow}>←</span>
                    <span className={styles.relationNodeName} style={{ color: NODE_COLORS[n.type] }}>{n.name}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

export default CodeMapGraph;
