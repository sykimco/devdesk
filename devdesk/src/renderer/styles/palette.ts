import type { NodeType, ChangeType } from '../shared/types/models';

export const NODE_COLORS: Record<NodeType, string> = {
  controller: '#22d3ee',
  service: '#fbbf24',
  repository: '#4ade80',
  entity: '#a78bfa',
  component: '#f472b6',
  interface: '#94a3b8',
  class: '#64748b',
};

export const NODE_BG: Record<NodeType, string> = {
  controller: 'rgba(34,211,238,0.08)',
  service: 'rgba(251,191,36,0.08)',
  repository: 'rgba(74,222,128,0.08)',
  entity: 'rgba(167,139,250,0.08)',
  component: 'rgba(244,114,182,0.08)',
  interface: 'rgba(148,163,184,0.08)',
  class: 'rgba(100,116,139,0.08)',
};

export const CHANGE_BADGE: Record<ChangeType, { color: string; label: string }> = {
  ADDED: { color: '#4ade80', label: 'A' },
  MODIFIED: { color: '#fbbf24', label: 'M' },
  DELETED: { color: '#f87171', label: 'D' },
  RENAMED: { color: '#a78bfa', label: 'R' },
};

export const METHOD_COLORS: Record<string, string> = {
  GET: '#4ade80',
  POST: '#3b82f6',
  PUT: '#fbbf24',
  DELETE: '#f87171',
  PATCH: '#a78bfa',
};

/** 의존성 그래프. 문제 선은 빨강을 쓴다. 노랑은 service 노드 색과 겹친다. */
export const GRAPH_COLORS = {
  canvas: '#0d0d10',
  border: '#1f1f24',
  grid: '#1f1f24',
  node: '#111116',
  nodeSelected: '#18181b',
  text: '#e4e4e7',
  subText: '#a1a1aa',
  folder: '#3f3f46',
  edge: '#3f3f46',
  edgeActive: '#71717a',
  selected: '#22d3ee',
  issue: '#f87171',
};
