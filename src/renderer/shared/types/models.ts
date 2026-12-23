export type NodeType = 'controller' | 'service' | 'repository' | 'entity' | 'component' | 'interface' | 'class';
/**
 * 파일 사이 선의 종류.
 * - import: 값을 가져와 실제로 쓴다
 * - type: 타입만 가져온다 (TS 의 import type). 컴파일 후 사라지므로 런타임 협력이 아니다
 * - field / constructor: 필드나 생성자로 주입받아 함께 일한다 (Java)
 * - implements / extends: 구현하거나 상속한다
 */
export type EdgeRelation = 'import' | 'type' | 'field' | 'constructor' | 'implements' | 'extends';
export type ChangeType = 'ADDED' | 'MODIFIED' | 'DELETED' | 'RENAMED';

export interface Project {
  id: string;
  name: string;
  description: string;
  projectPath: string;
  lastSession: string;
  branch: string;
  nextTask: string;
  language: string;
  status: 'active' | 'paused';
}

export interface Session {
  id: string;
  projectId: string;
  projectName: string;
  startedAt: string;
  endedAt: string;
  duration: string;
  branch: string;
  startCommit: string;
  endCommit: string;
  commits: string[];
  changedFiles: { path: string; type: ChangeType }[];
  summary: string;
  nextTask: string;
  memo: string;
}

export interface Todo {
  id: string;
  projectId?: string;
  text: string;
  done: boolean;
  priority: 'high' | 'medium' | 'low';
  createdAt: string;
}

export interface ErrorEntry {
  id: string;
  projectId?: string;
  title: string;
  description: string;
  solution: string;
  solvedAt: string;
  tags: string[];
}

export interface ApiNote {
  id: string;
  projectId?: string;
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  endpoint: string;
  description: string;
  body?: string;
  response?: string;
}

export interface CodeNode {
  id: string;
  name: string;
  path: string;
  type: NodeType;
  x: number;
  y: number;
}

export interface CodeEdge {
  source: string;
  target: string;
  relation: EdgeRelation;
}
