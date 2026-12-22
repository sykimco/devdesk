import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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
import { GRAPH_COLORS, NODE_COLORS } from "../../../styles/palette";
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
  /** 빨갛게 강조할 선. `${source}->${target}` 형식 */
  issueEdgeKeys?: ReadonlySet<string>;
  /** 그래프가 바뀔 때마다 전체가 보이게 맞춘다 */
  fitAll?: boolean;
  /** 전체를 맞출 때 이보다 작게 줄이지 않는다. 글자를 읽을 수 있는 하한 */
  minFitZoom?: number;
  /** 선 모양. 노드가 많아 선이 겹치면 곡선(default)이 덜 엉킨다 */
  edgeType?: "smoothstep" | "default";
  /** 주면 선을 누를 수 있다. 폴더 사이 선에서 어떤 파일끼리 이어졌는지 보여줄 때 쓴다 */
  onEdgeSelect?: (key: string) => void;
  /** 눌러서 고른 선. `${source}->${target}` */
  selectedEdgeKey?: string | null;
};

export const edgeKey = (edge: { source: string; target: string }) =>
  `${edge.source}->${edge.target}`;

function nodeStyle(
  node: GraphNode,
  selectedId: string | null,
  highlighted: Set<string>,
  hoverNeighbors: Set<string> | null = null,
): Node["style"] {
  const color = node.kind === "module" ? GRAPH_COLORS.folder : NODE_COLORS[node.type];
  return {
    width: node.width ?? NODE_WIDTH,
    height: node.height ?? NODE_HEIGHT,
    border: `1px solid ${selectedId === node.id ? GRAPH_COLORS.selected : color}`,
    borderRadius: 6,
    // 고립 파일은 속을 비워서 쓰이는 노드와 구분한다.
    background: node.hasUnused
      ? "transparent"
      : selectedId === node.id
        ? GRAPH_COLORS.nodeSelected
        : GRAPH_COLORS.node,
    color: GRAPH_COLORS.text,
    opacity: hoverNeighbors
      ? hoverNeighbors.has(node.id)
        ? 1
        : 0.25
      : selectedId &&
          node.kind !== "module" &&
          node.id !== selectedId &&
          !highlighted.has(node.id)
        ? 0.35
        : 1,
    transition: "opacity 120ms",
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
          <span className={styles.nodeNameRow}>
            <span className={styles.nodeName}>{node.name}</span>
            {node.hasIssue && (
              <span className={styles.issueDot} role="img" aria-label="안에 순환 참조 있음" />
            )}
          </span>
          <span
            className={styles.nodeType}
            style={{
              color:
                node.kind === "module" ? GRAPH_COLORS.subText : NODE_COLORS[node.type],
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
  issueEdgeKeys,
  fitAll = false,
  minFitZoom = 0.6,
  edgeType = "smoothstep",
  onEdgeSelect,
  selectedEdgeKey = null,
}: Props) {
  const layoutedNodes = useMemo(
    () => makeNodes(nodes, edges, selectedId, highlightIds),
    [nodes, edges],
  );
  const [flowNodes, setFlowNodes, onNodesChange] = useNodesState(layoutedNodes);
  const flow = useRef<ReactFlowInstance | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  // 마우스를 올린 노드와 직접 이어진 노드만 남긴다.
  const hoverNeighbors = useMemo(() => {
    if (!hoveredId) return null;
    const near = new Set([hoveredId]);
    for (const edge of edges) {
      if (edge.source === hoveredId) near.add(edge.target);
      if (edge.target === hoveredId) near.add(edge.source);
    }
    return near;
  }, [hoveredId, edges]);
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
          ? { ...node, style: nodeStyle(source, selectedId, highlighted, hoverNeighbors) }
          : node;
      }),
    );
  }, [selectedId, highlightIds, nodes, setFlowNodes, hoverNeighbors]);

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

  useEffect(() => {
    if (!fitAll || layoutedNodes.length === 0) return;
    const frame = requestAnimationFrame(() => {
      void flow.current?.fitView({ padding: 0.2, minZoom: minFitZoom, maxZoom: 1, duration: 200 });
    });
    return () => cancelAnimationFrame(frame);
  }, [fitAll, layoutedNodes, minFitZoom]);

  const flowEdges: Edge[] = edges.map((edge) => {
    const issue = issueEdgeKeys?.has(edgeKey(edge)) ?? false;
    const touchesHover =
      hoveredId !== null && (edge.source === hoveredId || edge.target === hoveredId);
    const picked = selectedEdgeKey === edgeKey(edge);
    const active =
      picked || touchesHover || selectedId === edge.source || selectedId === edge.target;
    const stroke = issue
      ? GRAPH_COLORS.issue
      : picked
        ? GRAPH_COLORS.selected
        : active
          ? GRAPH_COLORS.edgeActive
          : GRAPH_COLORS.edge;
    return {
      id: edgeKey(edge),
      source: edge.source,
      target: edge.target,
      type: edgeType,
      label: edge.count > 1 ? String(edge.count) : undefined,
      labelStyle: {
        fill: issue ? GRAPH_COLORS.issue : GRAPH_COLORS.subText,
        fontSize: 10,
        fontFamily: "JetBrains Mono, monospace",
      },
      labelBgStyle: { fill: GRAPH_COLORS.canvas, stroke: GRAPH_COLORS.border },
      labelBgPadding: [4, 2] as [number, number],
      labelBgBorderRadius: 3,
      // 선은 노드 아래에 둔다. 위에 있으면 선이 지나가는 노드가 클릭되지 않는다.
      zIndex: 0,
      // 누를 수 있는 선만 투명한 클릭 영역을 둔다. 선이 노드 아래 있어 노드 클릭은 막지 않는다.
      interactionWidth: onEdgeSelect ? 14 : 0,
      style: {
        stroke,
        // 묶인 관계가 많을수록 굵게. 문제 선은 항상 2px 이상
        strokeWidth: Math.max(issue ? 2 : 0, Math.min(1.25 + (edge.count - 1) / 4, 3.5)),
        // 타입만 가져오는 선은 점선. 실행 중 협력이 아니다.
        strokeDasharray: edge.relation === "type" ? "4 3" : undefined,
        opacity: hoveredId
          ? touchesHover
            ? 1
            : 0.08
          : !issue && selectedId && !active
            ? 0.2
            : 1,
        transition: "opacity 120ms",
      },
      // 선 굵기와 상관없이 화살표 크기를 고정한다.
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: stroke,
        width: 14,
        height: 14,
        markerUnits: "userSpaceOnUse",
      },
    };
  });

  return (
    <div className={styles.canvas} aria-label="코드 파일 import 관계 그래프">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onNodeClick={(_event, node) => onSelect(node.id)}
        onNodeMouseEnter={(_event, node) => setHoveredId(node.id)}
        onNodeMouseLeave={() => setHoveredId(null)}
        onEdgeClick={onEdgeSelect ? (_event, edge) => onEdgeSelect(edge.id) : undefined}
        onInit={(instance) => {
          flow.current = instance;
        }}
        defaultViewport={{ x: 28, y: 28, zoom: 0.9 }}
        fitView={fitAll}
        fitViewOptions={{ padding: 0.2, minZoom: minFitZoom, maxZoom: 1 }}
        proOptions={{ hideAttribution: true }}
        minZoom={0.1}
        maxZoom={2}
        nodesConnectable={false}
        // 노드를 끌어 옮길 일이 없다. 화살표 키로 노드가 움직이는 기본 동작도 같이 막는다.
        nodesDraggable={false}
        onlyRenderVisibleElements
      >
        <Background color={GRAPH_COLORS.grid} gap={17} size={1} />
        <Controls
          showInteractive={false}
          fitViewOptions={{ padding: 0.18, maxZoom: 1 }}
        />
      </ReactFlow>
    </div>
  );
}

export default CodeMapGraph;
