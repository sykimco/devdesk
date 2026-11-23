import type { CodeEdge, CodeNode } from "../../../shared/types/models";
import { NODE_COLORS } from "../../../styles/palette";
import styles from "./CodeMapGraph.module.css";

type Props = {
  nodes: CodeNode[];
  edges: CodeEdge[];
  selectedId: string | null;
  highlightIds: string[];
  zoom: number;
  onSelect: (id: string) => void;
};

function CodeMapGraph({
  nodes,
  edges,
  selectedId,
  highlightIds,
  zoom,
  onSelect,
}: Props) {
  const width = 760 / zoom;
  const height = 490 / zoom;
  const viewBox = `${(760 - width) / 2} ${(490 - height) / 2} ${width} ${height}`;
  return (
    <div className={styles.canvas}>
      <svg viewBox={viewBox} role="img" aria-label="코드 노드 관계 그래프">
        <defs>
          <pattern
            id="code-map-dots"
            width="17"
            height="17"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r="1" fill="#263951" />
          </pattern>
          <marker
            id="code-map-arrow"
            markerWidth="8"
            markerHeight="8"
            refX="7"
            refY="4"
            orient="auto"
          >
            <path
              d="M0 0 L8 4 L0 8"
              fill="none"
              stroke="#7da2df"
              strokeWidth="1.5"
            />
          </marker>
        </defs>
        <rect x="0" y="0" width="760" height="490" fill="url(#code-map-dots)" />
        {edges.map((edge, index) => {
          const source = nodes.find((node) => node.id === edge.source);
          const target = nodes.find((node) => node.id === edge.target);
          if (!source || !target) return null;
          const active = selectedId === source.id || selectedId === target.id;
          return (
            <line
              key={index}
              x1={source.x}
              y1={source.y}
              x2={target.x}
              y2={target.y}
              stroke={active ? "#7da2df" : "#405574"}
              strokeWidth={active ? 2 : 1.2}
              markerEnd="url(#code-map-arrow)"
              opacity={selectedId && !active ? 0.45 : 1}
            />
          );
        })}
        {nodes.map((node) => {
          const color = NODE_COLORS[node.type];
          const selected = selectedId === node.id;
          const impacted = highlightIds.includes(node.id);
          return (
            <g
              key={node.id}
              transform={`translate(${node.x},${node.y})`}
              onClick={() => onSelect(node.id)}
              className={styles.node}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter") onSelect(node.id);
              }}
            >
              <title>{node.path}</title>
              <rect
                x="-70"
                y="-21"
                width="140"
                height="42"
                rx="8"
                fill={selected ? "#183b38" : "#1a2331"}
                stroke={impacted ? "#ffca5c" : selected ? "#52d9a6" : color}
                strokeWidth={selected ? 2 : 1}
              />
              <circle cx="-52" cy="0" r="7" fill={color} />
              <text
                x="-39"
                y="-2"
                fill="#eef4ff"
                fontSize="11"
                fontWeight="600"
              >
                {node.name.length > 18
                  ? `${node.name.slice(0, 16)}…`
                  : node.name}
              </text>
              <text x="-39" y="12" fill={color} fontSize="9">
                {node.type}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default CodeMapGraph;
