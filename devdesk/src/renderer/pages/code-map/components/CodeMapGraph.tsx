import { useEffect, useMemo, useRef, type ReactNode } from "react";
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  useNodesState,
  type Edge,
  type Node,
  type ReactFlowInstance,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { CodeEdge } from "../../../shared/types/models";
import { NODE_COLORS } from "../../../styles/palette";
import { layoutCodeMap, NODE_HEIGHT, NODE_WIDTH } from "../layoutCodeMap";
import type { GraphEdge, GraphNode } from "../buildCodeMapView";
import styles from "./CodeMapGraph.module.css";

type Props = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  selectedId: string | null;
  highlightIds: string[];
  focusNodeId: string | null;
  zoom: number;
  onSelect: (id: string) => void;
};

function nodeStyle(
  node: GraphNode,
  selectedId: string | null,
  highlighted: Set<string>,
): Node["style"] {
  const color = node.kind === "module" ? "#5b8aff" : NODE_COLORS[node.type];
  return {
    width: node.width ?? NODE_WIDTH,
    height: node.height ?? NODE_HEIGHT,
    border: `1.5px solid ${highlighted.has(node.id) ? "#ffca5c" : selectedId === node.id ? "#52d9a6" : color}`,
    borderRadius: 8,
    background: selectedId === node.id ? "#183b38" : "#1a2331",
    color: "#eef4ff",
    boxShadow: selectedId === node.id ? "0 0 0 2px #52d9a633" : undefined,
    opacity:
      selectedId &&
      node.kind !== "module" &&
      node.id !== selectedId &&
      !highlighted.has(node.id)
        ? 0.35
        : 1,
  };
}

function makeNodes(
  source: GraphNode[],
  relations: GraphEdge[],
  selectedId: string | null,
  highlightIds: string[],
): Node[] {
  const byId = new Map(source.map((node) => [node.id, node]));
  const rootOf = (id: string) => {
    let node = byId.get(id);
    while (node?.parentId) node = byId.get(node.parentId);
    return node?.id;
  };
  const rootRelations: CodeEdge[] = [];
  const seen = new Set<string>();
  for (const edge of relations) {
    const from = rootOf(edge.source);
    const to = rootOf(edge.target);
    if (!from || !to || from === to || seen.has(`${from}\0${to}`)) continue;
    seen.add(`${from}\0${to}`);
    rootRelations.push({ source: from, target: to, relation: edge.relation });
  }
  const positions = layoutCodeMap(
    source.filter((node) => !node.parentId),
    rootRelations,
  );
  const highlighted = new Set(highlightIds);
  return source.map((node) => ({
    id: node.id,
    position: node.parentId
      ? { x: node.x, y: node.y }
      : (positions.get(node.id) ?? { x: 0, y: 0 }),
    parentId: node.parentId,
    extent: node.parentId ? ("parent" as const) : undefined,
    type: node.kind === "module" ? "folder" : undefined,
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    data: {
      label: (
        <div className={styles.nodeContent} title={node.path}>
          <span className={styles.nodeName}>
            {node.kind === "module" ? `▱ ${node.name}` : node.name}
          </span>
          <span
            className={styles.nodeType}
            style={{
              color:
                node.kind === "module" ? "#8fb5ff" : NODE_COLORS[node.type],
            }}
          >
            {node.kind === "module"
              ? `${node.fileCount}개 파일 · ${node.expanded ? "접기" : "펼치기"}`
              : node.type}
          </span>
        </div>
      ),
    },
    style: nodeStyle(node, selectedId, highlighted),
  }));
}

function FolderNode({ data }: NodeProps) {
  return (
    <div className={styles.folderNode}>
      <Handle type="target" position={Position.Left} />
      {data.label as ReactNode}
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

const nodeTypes = { folder: FolderNode };

function CodeMapGraph({
  nodes,
  edges,
  selectedId,
  highlightIds,
  focusNodeId,
  zoom,
  onSelect,
}: Props) {
  const layoutedNodes = useMemo(
    () => makeNodes(nodes, edges, selectedId, highlightIds),
    [nodes, edges],
  );
  const [flowNodes, setFlowNodes, onNodesChange] = useNodesState(layoutedNodes);
  const flow = useRef<ReactFlowInstance | null>(null);
  const lastZoom = useRef(zoom);
  useEffect(() => {
    setFlowNodes(layoutedNodes);
  }, [layoutedNodes, setFlowNodes]);

  useEffect(() => {
    const highlighted = new Set(highlightIds);
    const sourceById = new Map(nodes.map((node) => [node.id, node]));
    setFlowNodes((current) =>
      current.map((node) => {
        const source = sourceById.get(node.id);
        return source
          ? { ...node, style: nodeStyle(source, selectedId, highlighted) }
          : node;
      }),
    );
  }, [selectedId, highlightIds, nodes, setFlowNodes]);

  useEffect(() => {
    if (zoom !== lastZoom.current) {
      lastZoom.current = zoom;
      void flow.current?.zoomTo(zoom);
    }
  }, [zoom]);

  useEffect(() => {
    if (!focusNodeId || !layoutedNodes.some((node) => node.id === focusNodeId))
      return;
    const frame = requestAnimationFrame(() => {
      void flow.current?.fitView({
        nodes: [{ id: focusNodeId }],
        minZoom: 0.8,
        maxZoom: 1.1,
        duration: 250,
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [focusNodeId, layoutedNodes]);

  const flowEdges: Edge[] = edges.map((edge) => ({
    id: `${edge.source}->${edge.target}`,
    source: edge.source,
    target: edge.target,
    type: "smoothstep",
    label: edge.count > 1 ? `${edge.count} imports` : undefined,
    zIndex: 1,
    style: {
      stroke:
        selectedId === edge.source || selectedId === edge.target
          ? "#7da2df"
          : "#405574",
      opacity:
        selectedId && edge.source !== selectedId && edge.target !== selectedId
          ? 0.2
          : 1,
    },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#7da2df" },
  }));

  return (
    <div className={styles.canvas} aria-label="코드 파일 import 관계 그래프">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onNodeClick={(_event, node) => onSelect(node.id)}
        onInit={(instance) => {
          flow.current = instance;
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

export default CodeMapGraph;
