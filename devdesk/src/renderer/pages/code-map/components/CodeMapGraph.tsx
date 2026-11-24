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
import type { CodeEdge } from "../../../shared/types/models";
import { NODE_COLORS } from "../../../styles/palette";
import { layoutCodeMap, NODE_HEIGHT, NODE_WIDTH } from "../layoutCodeMap";
import type { GraphNode } from "../buildCodeMapView";
import styles from "./CodeMapGraph.module.css";

type Props = {
  nodes: GraphNode[];
  edges: CodeEdge[];
  selectedId: string | null;
  highlightIds: string[];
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
    width: NODE_WIDTH,
    height: NODE_HEIGHT,
    border: `1.5px solid ${highlighted.has(node.id) ? "#ffca5c" : selectedId === node.id ? "#52d9a6" : color}`,
    borderRadius: 8,
    background: selectedId === node.id ? "#183b38" : "#1a2331",
    color: "#eef4ff",
    boxShadow: selectedId === node.id ? "0 0 0 2px #52d9a633" : undefined,
  };
}

function makeNodes(
  source: GraphNode[],
  relations: CodeEdge[],
  selectedId: string | null,
  highlightIds: string[],
): Node[] {
  const positions = layoutCodeMap(source, relations);
  const highlighted = new Set(highlightIds);
  return source.map((node) => ({
    id: node.id,
    position: positions.get(node.id) ?? { x: 0, y: 0 },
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
            {node.kind === "module" ? `${node.fileCount}개 파일` : node.type}
          </span>
        </div>
      ),
    },
    style: nodeStyle(node, selectedId, highlighted),
  }));
}

function CodeMapGraph({
  nodes,
  edges,
  selectedId,
  highlightIds,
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
  const positionCache = useRef(new Map<string, { x: number; y: number }>());

  useEffect(() => {
    const occupied = layoutedNodes.flatMap((node) => {
      const cached = positionCache.current.get(node.id);
      return cached ? [cached] : [];
    });
    const preserved = layoutedNodes.map((node) => {
      const cached = positionCache.current.get(node.id);
      const position = cached ? { ...cached } : { ...node.position };
      if (!cached) {
        while (
          occupied.some(
            (other) =>
              Math.abs(other.x - position.x) < NODE_WIDTH &&
              Math.abs(other.y - position.y) < NODE_HEIGHT,
          )
        ) {
          position.y += NODE_HEIGHT + 36;
        }
      }
      if (!cached) occupied.push(position);
      positionCache.current.set(node.id, position);
      return { ...node, position };
    });
    setFlowNodes(preserved);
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

  const flowEdges: Edge[] = edges.map((edge) => ({
    id: `${edge.source}->${edge.target}`,
    source: edge.source,
    target: edge.target,
    type: "smoothstep",
    label: nodes[0]?.kind === "module" ? undefined : edge.relation,
    style: {
      stroke:
        selectedId === edge.source || selectedId === edge.target
          ? "#7da2df"
          : "#405574",
    },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#7da2df" },
  }));

  return (
    <div className={styles.canvas} aria-label="코드 파일 import 관계 그래프">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        onNodesChange={onNodesChange}
        onNodeClick={(_event, node) => onSelect(node.id)}
        onNodeDragStop={(_event, node) => {
          positionCache.current.set(node.id, node.position);
        }}
        onInit={(instance) => {
          flow.current = instance;
        }}
        fitView
        fitViewOptions={{ padding: 0.18, maxZoom: 1 }}
        minZoom={0.1}
        maxZoom={2}
        nodesConnectable={false}
        onlyRenderVisibleElements
      >
        <Background color="#263951" gap={17} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}

export default CodeMapGraph;
