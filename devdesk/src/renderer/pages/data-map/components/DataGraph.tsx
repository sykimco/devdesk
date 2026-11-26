import { useEffect, useMemo, useRef } from "react";
import {
  Background,
  Controls,
  MarkerType,
  Position,
  ReactFlow,
  useNodesState,
  type Edge,
  type Node,
  type ReactFlowInstance,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { graphlib, layout as dagreLayout } from "@dagrejs/dagre";
import type {
  JsonFileStructure,
  JsonReference,
} from "../../../shared/types/dataMap";
import styles from "../DataMapPage.module.css";

type Props = {
  files: JsonFileStructure[];
  references: JsonReference[];
  selectedId: string | null;
  mode: "graph" | "structure";
  zoom: number;
  query: string;
  onSelect: (id: string) => void;
  onZoomChange: (zoom: number) => void;
  onSelectReference: (reference: JsonReference) => void;
};

const NODE_WIDTH = 180;
const NODE_HEIGHT = 64;

function layoutFiles(files: JsonFileStructure[], references: JsonReference[]) {
  const graph = new graphlib.Graph();
  graph.setGraph({
    rankdir: "LR",
    nodesep: 38,
    ranksep: 90,
    marginx: 28,
    marginy: 28,
  });
  graph.setDefaultEdgeLabel(() => ({}));
  const fileIds = new Set(files.map((file) => file.id));
  for (const file of files)
    graph.setNode(file.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  for (const reference of references) {
    if (
      reference.matchedCount > 0 &&
      fileIds.has(reference.sourceFileId) &&
      fileIds.has(reference.targetFileId)
    ) {
      graph.setEdge(reference.sourceFileId, reference.targetFileId);
    }
  }
  const positions = new Map<string, { x: number; y: number }>();
  if (graph.edgeCount() === 0) {
    files.forEach((file, index) =>
      positions.set(file.id, {
        x: 28 + (index % 3) * (NODE_WIDTH + 70),
        y: 28 + Math.floor(index / 3) * (NODE_HEIGHT + 42),
      }),
    );
  } else {
    dagreLayout(graph);
    for (const file of files) {
      const point = graph.node(file.id);
      positions.set(file.id, {
        x: point.x - NODE_WIDTH / 2,
        y: point.y - NODE_HEIGHT / 2,
      });
    }
  }
  return positions;
}

function nodeStyle(
  id: string,
  selectedId: string | null,
  related: Set<string>,
) {
  const selected = id === selectedId;
  return {
    width: NODE_WIDTH,
    height: NODE_HEIGHT,
    border: `1.5px solid ${selected ? "#58a0ff" : "#53677b"}`,
    borderRadius: 7,
    background: selected ? "#1b3559" : "#1a2632",
    color: "#eef3fb",
    boxShadow: selected ? "0 0 0 2px #58a0ff33" : undefined,
    opacity: selectedId && !selected && !related.has(id) ? 0.35 : 1,
  };
}

function graphNodes(
  files: JsonFileStructure[],
  references: JsonReference[],
): Node[] {
  const positions = layoutFiles(files, references);
  return files.map((file) => ({
    id: file.id,
    position: positions.get(file.id) ?? { x: 0, y: 0 },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    data: {
      label: (
        <div className={styles.graphNodeContent} title={file.id}>
          <strong>{file.name}</strong>
          <small>
            {file.itemCount === null
              ? file.rootType
              : `${file.itemCount}개 항목`}
          </small>
        </div>
      ),
    },
  }));
}

function DataGraph({
  files,
  references,
  selectedId,
  mode,
  zoom,
  query,
  onSelect,
  onZoomChange,
  onSelectReference,
}: Props) {
  const analyzedFiles = useMemo(
    () =>
      files.filter(
        (file) => file.status === "analyzed" || file.status === "partial",
      ),
    [files],
  );
  const analyzedIds = useMemo(
    () => new Set(analyzedFiles.map((file) => file.id)),
    [analyzedFiles],
  );
  const visibleReferences = useMemo(
    () =>
      references.filter(
        (reference) =>
          reference.matchedCount > 0 &&
          analyzedIds.has(reference.sourceFileId) &&
          analyzedIds.has(reference.targetFileId),
      ),
    [references, analyzedIds],
  );
  const initialNodes = useMemo(
    () => graphNodes(analyzedFiles, visibleReferences),
    [analyzedFiles, visibleReferences],
  );
  const [flowNodes, setFlowNodes, onNodesChange] = useNodesState(initialNodes);
  const flow = useRef<ReactFlowInstance | null>(null);
  const lastZoom = useRef(zoom);
  const selected = files.find((file) => file.id === selectedId);
  const related = useMemo(() => {
    const ids = new Set<string>();
    for (const reference of visibleReferences) {
      if (reference.sourceFileId === selectedId)
        ids.add(reference.targetFileId);
      if (reference.targetFileId === selectedId)
        ids.add(reference.sourceFileId);
    }
    return ids;
  }, [visibleReferences, selectedId]);

  useEffect(() => {
    setFlowNodes(initialNodes);
  }, [initialNodes, setFlowNodes]);
  useEffect(() => {
    setFlowNodes((current) =>
      current.map((node) => ({
        ...node,
        style: nodeStyle(node.id, selectedId, related),
      })),
    );
  }, [selectedId, related, setFlowNodes]);
  useEffect(() => {
    if (zoom !== lastZoom.current) {
      lastZoom.current = zoom;
      void flow.current?.zoomTo(zoom);
    }
  }, [zoom]);
  useEffect(() => {
    const target = query.trim()
      ? analyzedFiles.find((file) =>
          file.id.toLowerCase().includes(query.trim().toLowerCase()),
        )?.id
      : selectedId;
    if (!target || !flow.current) return;
    const frame = requestAnimationFrame(() => {
      void flow.current?.fitView({
        nodes: [{ id: target }],
        minZoom: 0.8,
        maxZoom: 1.1,
        duration: 250,
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [query, selectedId, analyzedFiles]);

  const edges: Edge[] = visibleReferences.map((reference, index) => {
    const active =
      selectedId === reference.sourceFileId ||
      selectedId === reference.targetFileId;
    const verified = reference.evidence === "verified";
    const color = verified ? "#71ccaa" : "#aac6ed";
    return {
      id: `${reference.sourceFileId}:${reference.sourceField}:${reference.targetFileId}:${index}`,
      source: reference.sourceFileId,
      target: reference.targetFileId,
      type: "smoothstep",
      label: verified ? "검증" : "참조 후보",
      zIndex: 1,
      style: {
        stroke: color,
        strokeWidth: active ? 2 : 1.5,
        strokeDasharray: verified ? undefined : "5 4",
        opacity: selectedId && !active ? 0.25 : 1,
      },
      labelStyle: { fill: "#bacce5", fontSize: 10 },
      markerEnd: { type: MarkerType.ArrowClosed, color },
    };
  });

  if (mode === "structure") {
    return (
      <div className={styles.structureView}>
        <h3>{selected ? `${selected.name} 구조` : "파일을 선택하세요"}</h3>
        {selected?.issue && <p className={styles.empty}>{selected.issue}</p>}
        {selected && (
          <div>
            <span>최상위 타입</span>
            <code>{selected.rootType ?? "분석되지 않음"}</code>
          </div>
        )}
        {selected?.fields.map((field) => (
          <div key={field.path}>
            <span>{field.path}</span>
            <code>
              {field.types.join(" | ")} · {field.presentCount}회
            </code>
          </div>
        ))}
        {selected && selected.fields.length === 0 && !selected.issue && (
          <p className={styles.empty}>표시할 하위 필드가 없습니다.</p>
        )}
      </div>
    );
  }
  if (analyzedFiles.length === 0)
    return (
      <div className={styles.structureView}>
        확인된 파일 참조 관계가 없습니다. 참조 규칙 설정에서 후보를 승인하거나
        규칙을 추가하세요.
      </div>
    );
  return (
    <div className={styles.graphCanvas} aria-label="JSON 파일 참조 관계 그래프">
      <ReactFlow
        nodes={flowNodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onNodeClick={(_event, node) => onSelect(node.id)}
        onEdgeClick={(_event, edge) => {
          const index = Number(edge.id.split(":").at(-1));
          const reference = visibleReferences[index];
          if (reference) onSelectReference(reference);
        }}
        onInit={(instance) => {
          flow.current = instance;
          if (selectedId) {
            requestAnimationFrame(() => {
              void instance.fitView({
                nodes: [{ id: selectedId }],
                minZoom: 0.8,
                maxZoom: 1.1,
              });
            });
          }
        }}
        onMoveEnd={(_event, viewport) => {
          lastZoom.current = viewport.zoom;
          onZoomChange(viewport.zoom);
        }}
        defaultViewport={{ x: 28, y: 28, zoom: 0.9 }}
        proOptions={{ hideAttribution: true }}
        minZoom={0.1}
        maxZoom={2}
        nodesConnectable={false}
        onlyRenderVisibleElements
      >
        <Background color="#263951" gap={17} size={1} />
        <Controls
          showInteractive={false}
          fitViewOptions={{ padding: 0.18, maxZoom: 1 }}
        />
      </ReactFlow>
    </div>
  );
}

export default DataGraph;
