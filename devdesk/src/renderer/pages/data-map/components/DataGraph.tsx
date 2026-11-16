import { DATA_FILES, FILE_REFERENCES } from "../mockDataMap";
import styles from "../DataMapPage.module.css";

type Props = {
  selectedId: string;
  mode: "graph" | "structure";
  zoom: number;
  query: string;
  onSelect: (id: string) => void;
};

function DataGraph({ selectedId, mode, zoom, query, onSelect }: Props) {
  const selected =
    DATA_FILES.find((file) => file.id === selectedId) ?? DATA_FILES[0];
  if (mode === "structure") {
    return (
      <div className={styles.structureView}>
        <h3>{selected.name} 구조</h3>
        {Object.entries(selected.sample).map(([key, value]) => (
          <div key={key}>
            <span>{key}</span>
            <code>{Array.isArray(value) ? "number[]" : typeof value}</code>
          </div>
        ))}
      </div>
    );
  }
  const width = 700 / zoom;
  const height = 500 / zoom;
  return (
    <div className={styles.graphCanvas}>
      <svg
        viewBox={`${(700 - width) / 2} ${(500 - height) / 2} ${width} ${height}`}
        aria-label="JSON 파일 관계도"
      >
        <defs>
          <pattern
            id="data-map-dots"
            width="17"
            height="17"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r="1" fill="#294057" />
          </pattern>
          <marker
            id="data-map-arrow"
            markerWidth="8"
            markerHeight="8"
            refX="7"
            refY="4"
            orient="auto"
          >
            <path
              d="M0 0 L8 4 L0 8"
              fill="none"
              stroke="#aac6ed"
              strokeWidth="1.5"
            />
          </marker>
        </defs>
        <rect width="700" height="500" fill="url(#data-map-dots)" />
        {FILE_REFERENCES.map((reference) => {
          const source = DATA_FILES.find(
            (file) => file.id === reference.source,
          );
          const target = DATA_FILES.find(
            (file) => file.id === reference.target,
          );
          if (!source?.x || !target?.x) return null;
          const active = selectedId === source.id || selectedId === target.id;
          const midX = (source.x + target.x) / 2;
          const midY = (source.y + target.y) / 2;
          return (
            <g key={`${source.id}-${target.id}`} opacity={active ? 1 : 0.5}>
              <line
                x1={source.x}
                y1={source.y}
                x2={target.x}
                y2={target.y}
                stroke="#aac6ed"
                strokeWidth={active ? 2 : 1}
                markerEnd="url(#data-map-arrow)"
              />
              <rect
                x={midX - 36}
                y={midY - 11}
                width="72"
                height="22"
                rx="4"
                fill="#172431"
                stroke="#31475c"
              />
              <text
                x={midX}
                y={midY + 4}
                textAnchor="middle"
                fill="#bacce5"
                fontSize="9"
              >
                {reference.label}
              </text>
            </g>
          );
        })}
        {DATA_FILES.filter((file) => file.x > 0).map((file) => {
          const active = selectedId === file.id;
          const dim =
            query && !file.name.toLowerCase().includes(query.toLowerCase());
          return (
            <g
              key={file.id}
              transform={`translate(${file.x},${file.y})`}
              onClick={() => onSelect(file.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter") onSelect(file.id);
              }}
              tabIndex={0}
              role="button"
              className={styles.graphNode}
              opacity={dim ? 0.25 : 1}
            >
              <rect
                x="-72"
                y="-28"
                width="144"
                height="56"
                rx="7"
                fill={active ? "#1b3559" : "#1a2632"}
                stroke={active ? "#58a0ff" : "#53677b"}
                strokeWidth={active ? 2 : 1}
              />
              <text x="-56" y="5" fill="#80b5ff" fontSize="23">
                ▤
              </text>
              <text
                x="-27"
                y="-2"
                fill="#eef3fb"
                fontSize="12"
                fontWeight="600"
              >
                {file.name}
              </text>
              <text x="-27" y="15" fill="#9aaeca" fontSize="10">
                {file.count}개
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default DataGraph;
