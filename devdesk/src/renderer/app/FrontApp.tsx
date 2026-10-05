import { useState, useRef, useEffect } from 'react';
import {
  HashRouter,
  Routes,
  Route,
  NavLink,
  useNavigate,
  useParams,
} from 'react-router-dom';
import NewProjectPage from '../pages/form/project/NewProjectPage';

// ─── Types ───────────────────────────────────────────────────────────────────

type NodeType = 'controller' | 'service' | 'repository' | 'entity' | 'component' | 'interface' | 'class';
type EdgeRelation = 'import' | 'field' | 'constructor' | 'implements' | 'extends';
type ChangeType = 'ADDED' | 'MODIFIED' | 'DELETED' | 'RENAMED';

interface Project {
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

interface Session {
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

interface Todo {
  id: string;
  projectId?: string;
  text: string;
  done: boolean;
  priority: 'high' | 'medium' | 'low';
  createdAt: string;
}

interface ErrorEntry {
  id: string;
  projectId?: string;
  title: string;
  description: string;
  solution: string;
  solvedAt: string;
  tags: string[];
}

interface ApiNote {
  id: string;
  projectId?: string;
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  endpoint: string;
  description: string;
  body?: string;
  response?: string;
}

interface CodeNode {
  id: string;
  name: string;
  path: string;
  type: NodeType;
  x: number;
  y: number;
}

interface CodeEdge {
  source: string;
  target: string;
  relation: EdgeRelation;
}

// ─── Mock Data ───────────────────────────────────────────────────────────────

const PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'Ashen Heaven',
    description: 'Java Spring Boot RPG backend — battle system, skill engine, status effects.',
    projectPath: '/home/user/projects/ashen-heaven',
    lastSession: '5 days ago',
    branch: 'feat/battle-status',
    nextTask: 'Poison damage 구현',
    language: 'Java',
    status: 'active',
  },
  {
    id: 'p2',
    name: 'DevDesk',
    description: 'Electron personal developer workspace. Git-based session logging + Code Map.',
    projectPath: '/home/user/projects/devdesk',
    lastSession: '2 days ago',
    branch: 'feat/code-map-v1',
    nextTask: 'Cytoscape graph rendering',
    language: 'TypeScript',
    status: 'active',
  },
  {
    id: 'p3',
    name: 'Lumina API',
    description: 'REST API for image processing pipeline with async job queue.',
    projectPath: '/home/user/projects/lumina-api',
    lastSession: '3 weeks ago',
    branch: 'main',
    nextTask: 'S3 integration',
    language: 'Python',
    status: 'paused',
  },
];

const SESSIONS: Session[] = [
  {
    id: 's1',
    projectId: 'p1',
    projectName: 'Ashen Heaven',
    startedAt: '2026-09-30 14:02',
    endedAt: '2026-09-30 17:44',
    duration: '3h 42m',
    branch: 'feat/battle-status',
    startCommit: 'a3f2c8d',
    endCommit: 'e9b14fa',
    commits: ['e9b14fa — Add StatusType enum', 'c72a3b1 — Refactor HP/MP recovery'],
    changedFiles: [
      { path: 'src/battle/BattleService.java', type: 'MODIFIED' },
      { path: 'src/skill/SkillEffectData.java', type: 'MODIFIED' },
      { path: 'src/status/StatusType.java', type: 'ADDED' },
    ],
    summary: 'SkillEffectData 구조 수정, StatusType 추가, HP/MP recovery 분리',
    nextTask: 'Poison damage 구현, Sleep 상태 구현, BattleService 테스트',
    memo: 'StatusType.POISON은 매 턴 MaxHP의 5%씩 감소. 스택 여부 결정 필요.',
  },
  {
    id: 's2',
    projectId: 'p2',
    projectName: 'DevDesk',
    startedAt: '2026-09-29 10:15',
    endedAt: '2026-09-29 13:30',
    duration: '3h 15m',
    branch: 'feat/code-map-v1',
    startCommit: 'f1a2b3c',
    endCommit: '4d5e6f7',
    commits: ['4d5e6f7 — Add CodeNode/CodeEdge types', '8a9b0c1 — SQLite schema migration'],
    changedFiles: [
      { path: 'src/main/code-analysis/javaParser.ts', type: 'ADDED' },
      { path: 'src/main/database/migrations/003_code_map.ts', type: 'ADDED' },
      { path: 'src/renderer/pages/code-map/CodeMapPage.tsx', type: 'MODIFIED' },
    ],
    summary: 'Code Map 기반 구조 구현 — Java parser 초안, DB 마이그레이션',
    nextTask: 'Tree-sitter 바인딩 연결, Cytoscape 렌더링 기본',
    memo: 'tree-sitter-java 빌드 에러 발생 중. Electron rebuild 필요.',
  },
  {
    id: 's3',
    projectId: 'p1',
    projectName: 'Ashen Heaven',
    startedAt: '2026-09-25 09:00',
    endedAt: '2026-09-25 11:20',
    duration: '2h 20m',
    branch: 'feat/skill-engine',
    startCommit: '1b2c3d4',
    endCommit: '5e6f7a8',
    commits: ['5e6f7a8 — SkillService init', 'b9c0d1e — BattleEngine refactor'],
    changedFiles: [
      { path: 'src/skill/SkillService.java', type: 'MODIFIED' },
      { path: 'src/battle/BattleEngine.java', type: 'MODIFIED' },
    ],
    summary: 'Skill engine 기반 작업. BattleEngine에서 SkillService 분리.',
    nextTask: 'SkillEffectData 구조 설계',
    memo: '',
  },
];

const TODOS: Todo[] = [
  { id: 't1', projectId: 'p1', text: 'Poison damage 구현', done: false, priority: 'high', createdAt: '2026-09-30' },
  { id: 't2', projectId: 'p1', text: 'Sleep 상태 구현', done: false, priority: 'high', createdAt: '2026-09-30' },
  { id: 't3', projectId: 'p1', text: 'BattleService 테스트 작성', done: false, priority: 'medium', createdAt: '2026-09-30' },
  { id: 't4', projectId: 'p2', text: 'Tree-sitter 바인딩 연결', done: false, priority: 'high', createdAt: '2026-09-29' },
  { id: 't5', projectId: 'p2', text: 'Cytoscape 렌더링 기본', done: false, priority: 'medium', createdAt: '2026-09-29' },
  { id: 't6', projectId: 'p2', text: 'Session ↔ Code Map 연동', done: true, priority: 'medium', createdAt: '2026-09-28' },
];

const ERRORS: ErrorEntry[] = [
  {
    id: 'e1',
    projectId: 'p2',
    title: 'better-sqlite3 rebuild failure',
    description: 'Electron 빌드 시 better-sqlite3 native module rebuild 실패. Error: Cannot find module.',
    solution: 'electron-rebuild 실행 후 해결: npx electron-rebuild -f -w better-sqlite3',
    solvedAt: '2026-09-28',
    tags: ['electron', 'sqlite', 'native-module'],
  },
  {
    id: 'e2',
    projectId: 'p1',
    title: 'LazyInitializationException in BattleService',
    description: 'SkillEffect 조회 시 hibernate session이 이미 닫힌 상태. Lazy loading 실패.',
    solution: '@Transactional(readOnly = true) 추가 및 fetch join 쿼리로 변경.',
    solvedAt: '2026-09-20',
    tags: ['spring', 'hibernate', 'jpa'],
  },
];

const API_NOTES: ApiNote[] = [
  {
    id: 'a1',
    projectId: 'p1',
    name: 'Start Battle',
    method: 'POST',
    endpoint: '/api/battle/start',
    description: '전투 세션을 시작하고 BattleSession ID를 반환한다.',
    body: '{"playerId": "string", "enemyGroupId": "string"}',
    response: '{"sessionId": "string", "turnOrder": [...]}',
  },
  {
    id: 'a2',
    projectId: 'p1',
    name: 'Apply Skill',
    method: 'POST',
    endpoint: '/api/battle/{sessionId}/skill',
    description: '스킬을 시전한다. StatusEffect 적용 포함.',
    body: '{"actorId": "string", "skillId": "string", "targetId": "string"}',
    response: '{"damage": "number", "effects": [...], "nextTurn": {...}}',
  },
];

// ─── Code Map Data ─────────────────────────────────────────────────────────

const CODE_NODES: CodeNode[] = [
  { id: 'n1', name: 'BattleController', path: 'src/battle/BattleController.java', type: 'controller', x: 360, y: 60 },
  { id: 'n2', name: 'BattleTurnController', path: 'src/battle/BattleTurnController.java', type: 'controller', x: 600, y: 60 },
  { id: 'n3', name: 'BattleService', path: 'src/battle/BattleService.java', type: 'service', x: 360, y: 180 },
  { id: 'n4', name: 'SkillService', path: 'src/skill/SkillService.java', type: 'service', x: 200, y: 300 },
  { id: 'n5', name: 'BattleSessionStore', path: 'src/battle/BattleSessionStore.java', type: 'repository', x: 520, y: 300 },
  { id: 'n6', name: 'BattleEngine', path: 'src/battle/BattleEngine.java', type: 'component', x: 680, y: 180 },
  { id: 'n7', name: 'SkillEffectData', path: 'src/skill/SkillEffectData.java', type: 'entity', x: 200, y: 420 },
  { id: 'n8', name: 'StatusType', path: 'src/status/StatusType.java', type: 'class', x: 80, y: 300 },
  { id: 'n9', name: 'StatusEffectHandler', path: 'src/status/StatusEffectHandler.java', type: 'service', x: 80, y: 420 },
  { id: 'n10', name: 'PlayerRepository', path: 'src/player/PlayerRepository.java', type: 'repository', x: 520, y: 420 },
];

const CODE_EDGES: CodeEdge[] = [
  { source: 'n1', target: 'n3', relation: 'field' },
  { source: 'n2', target: 'n3', relation: 'field' },
  { source: 'n2', target: 'n6', relation: 'field' },
  { source: 'n3', target: 'n4', relation: 'constructor' },
  { source: 'n3', target: 'n5', relation: 'constructor' },
  { source: 'n3', target: 'n6', relation: 'constructor' },
  { source: 'n4', target: 'n7', relation: 'field' },
  { source: 'n4', target: 'n9', relation: 'field' },
  { source: 'n9', target: 'n8', relation: 'import' },
  { source: 'n5', target: 'n10', relation: 'field' },
];

// ─── Utilities ────────────────────────────────────────────────────────────────

const NODE_COLORS: Record<NodeType, string> = {
  controller: '#22d3ee',
  service: '#fbbf24',
  repository: '#4ade80',
  entity: '#a78bfa',
  component: '#f472b6',
  interface: '#94a3b8',
  class: '#64748b',
};

const NODE_BG: Record<NodeType, string> = {
  controller: 'rgba(34,211,238,0.08)',
  service: 'rgba(251,191,36,0.08)',
  repository: 'rgba(74,222,128,0.08)',
  entity: 'rgba(167,139,250,0.08)',
  component: 'rgba(244,114,182,0.08)',
  interface: 'rgba(148,163,184,0.08)',
  class: 'rgba(100,116,139,0.08)',
};

const CHANGE_BADGE: Record<ChangeType, { color: string; label: string }> = {
  ADDED: { color: '#4ade80', label: 'A' },
  MODIFIED: { color: '#fbbf24', label: 'M' },
  DELETED: { color: '#f87171', label: 'D' },
  RENAMED: { color: '#a78bfa', label: 'R' },
};

const METHOD_COLORS: Record<string, string> = {
  GET: '#4ade80',
  POST: '#3b82f6',
  PUT: '#fbbf24',
  DELETE: '#f87171',
  PATCH: '#a78bfa',
};

// ─── Icons (SVG inline) ───────────────────────────────────────────────────────

function Icon({ name, size = 16 }: { name: string; size?: number }) {
  const paths: Record<string, string> = {
    dashboard: 'M3 3h7v7H3V3zm0 11h7v7H3v-7zm11-11h7v7h-7V3zm0 11h7v7h-7v-7z',
    projects: 'M3 7a2 2 0 012-2h4a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7zm8 0a2 2 0 012-2h4a2 2 0 012 2v10a2 2 0 01-2 2h-4a2 2 0 01-2-2V7z',
    sessions: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
    codemap: 'M7 10l5 5 5-5M7 14l5 5 5-5M7 6l5 5 5-5',
    todo: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
    api: 'M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    error: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
    search: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z',
    play: 'M5 3l14 9-14 9V3z',
    stop: 'M4 4h16v16H4z',
    git: 'M12 3C9.27 3 7 5.27 7 8c0 2.09 1.26 3.88 3.08 4.66C9.38 15.28 7.52 17 5 17v2c3.24 0 5.79-2.03 6.73-4.85C13.27 14.84 15 13.03 15 11v-1h2V8h-2V7h-3V5h3V3h-3zm0 2v1h1v2H9.22C8.47 7.38 8 6.74 8 6c0-1.1.9-2 2-2h2z',
    plus: 'M12 4v16m8-8H4',
    chevronRight: 'M9 18l6-6-6-6',
    chevronDown: 'M6 9l6 6 6-6',
    external: 'M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14',
    x: 'M6 18L18 6M6 6l12 12',
    check: 'M5 13l4 4L19 7',
    graph: 'M4 20h16M4 20V8l8-4 8 4v12M8 20v-6h8v6',
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name] || paths.x} />
    </svg>
  );
}

// ─── Shared Components ────────────────────────────────────────────────────────

function Badge({ type }: { type: NodeType }) {
  return (
    <span
      className="font-mono text-[10px] px-1.5 py-0.5 rounded uppercase tracking-wider"
      style={{ color: NODE_COLORS[type], background: NODE_BG[type], border: `1px solid ${NODE_COLORS[type]}22` }}
    >
      {type}
    </span>
  );
}

function MethodBadge({ method }: { method: string }) {
  return (
    <span
      className="font-mono text-[10px] px-1.5 py-0.5 rounded font-semibold tracking-wider"
      style={{ color: METHOD_COLORS[method], background: `${METHOD_COLORS[method]}18`, border: `1px solid ${METHOD_COLORS[method]}33` }}
    >
      {method}
    </span>
  );
}

function ChangeBadge({ type }: { type: ChangeType }) {
  const c = CHANGE_BADGE[type];
  return (
    <span
      className="font-mono text-[10px] w-4 h-4 flex items-center justify-center rounded font-bold"
      style={{ color: c.color, background: `${c.color}22` }}
    >
      {c.label}
    </span>
  );
}

function PriorityDot({ priority }: { priority: 'high' | 'medium' | 'low' }) {
  const colors = { high: '#f87171', medium: '#fbbf24', low: '#6b7280' };
  return <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: colors[priority] }} />;
}

function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="font-mono text-xs tracking-widest uppercase text-zinc-500">{title}</h2>
      {action}
    </div>
  );
}

function Card({ children, className = '', onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className={`rounded-[6px] border border-[#1f1f24] bg-[#111116] ${onClick ? 'cursor-pointer hover:border-[#2a2a30] transition-colors' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

function StatTile({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
  return (
    <Card className="p-4">
      <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 mb-2">{label}</p>
      <p className="font-mono text-2xl font-semibold" style={{ color: accent || '#e4e4e7' }}>{value}</p>
    </Card>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center py-12 text-zinc-600 font-mono text-xs">
      {message}
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { path: '/', icon: 'dashboard', label: 'Dashboard' },
  { path: '/projects', icon: 'projects', label: 'Projects' },
  { path: '/sessions', icon: 'sessions', label: 'Sessions' },
  { path: '/code-map', icon: 'codemap', label: 'Code Map' },
  { path: '/todo', icon: 'todo', label: 'TODO' },
  { path: '/api-notes', icon: 'api', label: 'API Notes' },
  { path: '/error-log', icon: 'error', label: 'Error Log' },
  { path: '/search', icon: 'search', label: 'Search' },
];

function Sidebar() {
  return (
    <nav className="w-52 flex-shrink-0 flex flex-col border-r border-[#1f1f24] bg-[#0a0a0c]">
      <div className="px-5 py-4 border-b border-[#1f1f24]">
        <span className="font-mono text-sm font-semibold tracking-tight text-zinc-100">DevDesk</span>
        <span className="font-mono text-[9px] text-zinc-600 ml-2 tracking-widest uppercase">v0.1</span>
      </div>
      <div className="flex-1 py-3">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-4 py-2 mx-2 rounded text-xs transition-all ${
                isActive
                  ? 'bg-[#18181b] text-zinc-100'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-[#141417]'
              }`
            }
          >
            <Icon name={item.icon} size={14} />
            <span className="font-mono tracking-wide">{item.label}</span>
          </NavLink>
        ))}
      </div>
      <div className="px-4 py-3 border-t border-[#1f1f24]">
        <p className="font-mono text-[9px] text-zinc-700 tracking-widest uppercase">No active session</p>
      </div>
    </nav>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function Dashboard() {
  const navigate = useNavigate();
  const activeTodos = TODOS.filter((t) => !t.done).slice(0, 3);
  const recentError = ERRORS[0];
  const recentSessions = SESSIONS.slice(0, 2);

  return (
    <div className="p-6 space-y-8 max-w-5xl">
      <div>
        <h1 className="font-mono text-lg font-semibold text-zinc-100 mb-1">Dashboard</h1>
        <p className="text-xs text-zinc-500">Thu, October 1 · 2026</p>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <StatTile label="Active Projects" value={PROJECTS.filter((p) => p.status === 'active').length} accent="#22d3ee" />
        <StatTile label="Today's TODOs" value={TODOS.filter((t) => !t.done).length} accent="#fbbf24" />
        <StatTile label="Sessions Total" value={SESSIONS.length} accent="#4ade80" />
        <StatTile label="Errors Solved" value={ERRORS.filter((e) => e.solvedAt).length} accent="#a78bfa" />
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 space-y-3">
          <SectionHeader title="Recent Projects" />
          {PROJECTS.map((p) => (
            <Card key={p.id} className="p-4" onClick={() => navigate(`/projects/${p.id}`)}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <span className="text-sm font-medium text-zinc-100">{p.name}</span>
                  <span className={`ml-2 text-[10px] font-mono ${p.status === 'active' ? 'text-[#4ade80]' : 'text-zinc-600'}`}>
                    {p.status}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-zinc-600">{p.lastSession}</span>
              </div>
              <p className="text-xs text-zinc-500 mb-3 leading-relaxed">{p.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] text-zinc-600">→ {p.nextTask}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] text-[#3b82f6] border border-[#3b82f633] px-1.5 py-0.5 rounded">
                    {p.branch}
                  </span>
                  <button
                    className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#3b82f610] text-[#3b82f6] border border-[#3b82f633] hover:bg-[#3b82f620] transition-colors"
                    onClick={(e) => { e.stopPropagation(); navigate(`/sessions`); }}
                  >
                    Continue
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="space-y-5">
          <div>
            <SectionHeader title="Today's TODOs" />
            <Card className="divide-y divide-[#1f1f24]">
              {activeTodos.map((t) => (
                <div key={t.id} className="flex items-center gap-2.5 px-3 py-2.5">
                  <PriorityDot priority={t.priority} />
                  <span className="text-xs text-zinc-300 flex-1 leading-relaxed">{t.text}</span>
                </div>
              ))}
              {activeTodos.length === 0 && <EmptyState message="All done" />}
            </Card>
          </div>

          <div>
            <SectionHeader title="Recent Sessions" />
            <Card className="divide-y divide-[#1f1f24]">
              {recentSessions.map((s) => (
                <div key={s.id} className="px-3 py-2.5 cursor-pointer hover:bg-[#141417] transition-colors" onClick={() => navigate('/sessions')}>
                  <p className="text-xs text-zinc-300 font-medium mb-0.5">{s.projectName}</p>
                  <p className="font-mono text-[10px] text-zinc-600">{s.startedAt.split(' ')[0]} · {s.duration}</p>
                </div>
              ))}
            </Card>
          </div>

          <div>
            <SectionHeader title="Latest Error" />
            {recentError && (
              <Card className="p-3">
                <p className="text-xs text-zinc-200 mb-1">{recentError.title}</p>
                <p className="font-mono text-[10px] text-zinc-500 mb-2">Solved {recentError.solvedAt}</p>
                <div className="flex flex-wrap gap-1">
                  {recentError.tags.map((t) => (
                    <span key={t} className="font-mono text-[9px] px-1.5 py-0.5 bg-[#18181b] text-zinc-500 rounded border border-[#2a2a30]">{t}</span>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Projects ─────────────────────────────────────────────────────────────────

function ProjectList() {
  const navigate = useNavigate();
  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-mono text-lg font-semibold text-zinc-100">Projects</h1>
        <button onClick={() => navigate('/projects/new')} className="flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded bg-[#3b82f610] text-[#3b82f6] border border-[#3b82f633] hover:bg-[#3b82f620] transition-colors">
          <Icon name="plus" size={13} />
          New Project
        </button>
      </div>
      <div className="space-y-3">
        {PROJECTS.map((p) => (
          <Card key={p.id} className="p-5" onClick={() => navigate(`/projects/${p.id}`)}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-base font-semibold text-zinc-100">{p.name}</span>
                  <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${
                    p.status === 'active'
                      ? 'text-[#4ade80] border-[#4ade8033] bg-[#4ade8010]'
                      : 'text-zinc-600 border-[#2a2a30] bg-[#141417]'
                  }`}>{p.status}</span>
                  <span className="font-mono text-[10px] text-zinc-600 border border-[#1f1f24] px-1.5 py-0.5 rounded">{p.language}</span>
                </div>
                <p className="text-xs text-zinc-500 mb-3 leading-relaxed">{p.description}</p>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-[10px] text-zinc-600">
                    <span className="text-zinc-700">last session</span> {p.lastSession}
                  </span>
                  <span className="font-mono text-[10px] text-[#3b82f6]">{p.branch}</span>
                </div>
              </div>
              <div className="ml-4 text-right">
                <p className="font-mono text-[10px] text-zinc-600 mb-1">next</p>
                <p className="text-xs text-zinc-400">→ {p.nextTask}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const project = PROJECTS.find((p) => p.id === id) || PROJECTS[0];
  const [tab, setTab] = useState<'overview' | 'todo' | 'api' | 'errors' | 'sessions' | 'codemap'>('overview');

  const projectSessions = SESSIONS.filter((s) => s.projectId === project.id);
  const projectTodos = TODOS.filter((t) => t.projectId === project.id);
  const projectApis = API_NOTES.filter((a) => a.projectId === project.id);
  const projectErrors = ERRORS.filter((e) => e.projectId === project.id);

  const TABS = [
    { key: 'overview', label: 'Overview' },
    { key: 'todo', label: `TODO (${projectTodos.filter((t) => !t.done).length})` },
    { key: 'api', label: 'API Notes' },
    { key: 'errors', label: 'Error Log' },
    { key: 'sessions', label: 'Sessions' },
    { key: 'codemap', label: 'Code Map' },
  ] as const;

  return (
    <div className="p-6 max-w-4xl">
      <button
        onClick={() => navigate('/projects')}
        className="font-mono text-xs text-zinc-600 hover:text-zinc-400 flex items-center gap-1 mb-4 transition-colors"
      >
        ← Projects
      </button>
      <div className="flex items-start justify-between mb-5">
        <div>
          <h1 className="font-mono text-lg font-semibold text-zinc-100 mb-1">{project.name}</h1>
          <p className="text-xs text-zinc-500">{project.projectPath}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-[#3b82f6] border border-[#3b82f633] px-2 py-1 rounded">{project.branch}</span>
          <button
            onClick={() => navigate('/sessions')}
            className="flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded bg-[#3b82f6] text-white hover:bg-[#2563eb] transition-colors"
          >
            <Icon name="play" size={12} />
            Start Session
          </button>
        </div>
      </div>

      <div className="flex items-center gap-0 border-b border-[#1f1f24] mb-5">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`font-mono text-xs px-4 py-2 border-b-2 transition-colors ${
              tab === t.key
                ? 'border-[#3b82f6] text-zinc-100'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-4">
          <Card className="p-4">
            <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Description</p>
            <p className="text-sm text-zinc-300 leading-relaxed">{project.description}</p>
          </Card>
          <div className="grid grid-cols-3 gap-3">
            <StatTile label="Sessions" value={projectSessions.length} accent="#22d3ee" />
            <StatTile label="Open TODOs" value={projectTodos.filter((t) => !t.done).length} accent="#fbbf24" />
            <StatTile label="Errors Solved" value={projectErrors.length} accent="#4ade80" />
          </div>
          {projectSessions[0] && (
            <Card className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-3">Last Session</p>
              <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                {[
                  ['Date', projectSessions[0].startedAt.split(' ')[0]],
                  ['Duration', projectSessions[0].duration],
                  ['Branch', projectSessions[0].branch],
                  ['Commits', projectSessions[0].commits.length.toString()],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center gap-3">
                    <span className="font-mono text-[10px] text-zinc-600 w-20">{k}</span>
                    <span className="font-mono text-xs text-zinc-300">{v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-[#1f1f24]">
                <p className="text-xs text-zinc-400 leading-relaxed">{projectSessions[0].summary}</p>
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === 'sessions' && (
        <div className="space-y-3">
          {projectSessions.map((s) => (
            <Card key={s.id} className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="font-mono text-xs text-zinc-100">{s.startedAt}</span>
                  <span className="font-mono text-[10px] text-zinc-600 ml-3">{s.duration}</span>
                </div>
                <span className="font-mono text-[10px] text-[#3b82f6] border border-[#3b82f633] px-1.5 py-0.5 rounded">{s.branch}</span>
              </div>
              <p className="text-xs text-zinc-400 mb-3 leading-relaxed">{s.summary}</p>
              <div className="space-y-1">
                {s.changedFiles.slice(0, 3).map((f) => (
                  <div key={f.path} className="flex items-center gap-2">
                    <ChangeBadge type={f.type} />
                    <span className="font-mono text-[10px] text-zinc-500">{f.path}</span>
                  </div>
                ))}
              </div>
              {s.nextTask && (
                <p className="font-mono text-[10px] text-zinc-600 mt-3">→ {s.nextTask}</p>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === 'todo' && (
        <div className="space-y-2">
          {projectTodos.map((t) => (
            <Card key={t.id} className="flex items-center gap-3 px-4 py-3">
              <input type="checkbox" defaultChecked={t.done} className="accent-[#3b82f6]" />
              <PriorityDot priority={t.priority} />
              <span className={`flex-1 text-sm ${t.done ? 'line-through text-zinc-600' : 'text-zinc-300'}`}>{t.text}</span>
              <span className="font-mono text-[10px] text-zinc-600">{t.createdAt}</span>
            </Card>
          ))}
        </div>
      )}

      {tab === 'api' && (
        <div className="space-y-3">
          {projectApis.map((a) => (
            <Card key={a.id} className="p-4">
              <div className="flex items-center gap-3 mb-2">
                <MethodBadge method={a.method} />
                <span className="font-mono text-xs text-zinc-300">{a.endpoint}</span>
                <span className="text-xs text-zinc-500 ml-auto">{a.name}</span>
              </div>
              <p className="text-xs text-zinc-500 mb-3">{a.description}</p>
              {a.body && (
                <div className="font-mono text-[10px] bg-[#0a0a0c] border border-[#1f1f24] rounded p-2 text-zinc-400 mb-2 whitespace-pre-wrap">{a.body}</div>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === 'errors' && (
        <div className="space-y-3">
          {projectErrors.map((e) => (
            <Card key={e.id} className="p-4">
              <div className="flex items-start justify-between mb-2">
                <span className="text-sm font-medium text-zinc-100">{e.title}</span>
                <span className="font-mono text-[10px] text-[#4ade80]">Solved {e.solvedAt}</span>
              </div>
              <p className="text-xs text-zinc-500 mb-3 leading-relaxed">{e.description}</p>
              <div className="bg-[#0a0a0c] border border-[#1f1f24] rounded p-2 mb-3">
                <p className="font-mono text-[10px] text-zinc-600 mb-1">Solution</p>
                <p className="font-mono text-[10px] text-[#4ade80]">{e.solution}</p>
              </div>
              <div className="flex gap-1">{e.tags.map((t) => <span key={t} className="font-mono text-[9px] px-1.5 py-0.5 bg-[#18181b] text-zinc-500 rounded border border-[#2a2a30]">{t}</span>)}</div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'codemap' && (
        <div>
          <p className="font-mono text-xs text-zinc-500 mb-4">Showing dependency graph for <span className="text-zinc-300">{project.name}</span></p>
          <CodeMapGraph highlightIds={[]} />
        </div>
      )}
    </div>
  );
}

// ─── Sessions ────────────────────────────────────────────────────────────────

function Sessions() {
  const navigate = useNavigate();
  const [activeSession, setActiveSession] = useState(false);
  const [selected, setSelected] = useState<Session | null>(null);

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-mono text-lg font-semibold text-zinc-100">Sessions</h1>
        <button
          onClick={() => setActiveSession((v) => !v)}
          className={`flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded border transition-colors ${
            activeSession
              ? 'bg-[#f8717120] text-[#f87171] border-[#f8717133] hover:bg-[#f8717130]'
              : 'bg-[#4ade8015] text-[#4ade80] border-[#4ade8033] hover:bg-[#4ade8025]'
          }`}
        >
          <Icon name={activeSession ? 'stop' : 'play'} size={12} />
          {activeSession ? 'End Session' : 'Start Session'}
        </button>
      </div>

      {activeSession && (
        <Card className="p-4 mb-5 border-[#4ade8033]">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse" />
            <span className="font-mono text-xs text-[#4ade80]">Active Session</span>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {[
              ['Project', 'Ashen Heaven'],
              ['Branch', 'feat/battle-status'],
              ['Start', '16:32'],
              ['Commit', 'e9b14fa'],
            ].map(([k, v]) => (
              <div key={k}>
                <p className="font-mono text-[10px] text-zinc-600 mb-0.5">{k}</p>
                <p className="font-mono text-xs text-zinc-200">{v}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-2 space-y-2">
          <SectionHeader title={`History (${SESSIONS.length})`} />
          {SESSIONS.map((s) => (
            <Card
              key={s.id}
              className={`p-3 cursor-pointer transition-colors ${selected?.id === s.id ? 'border-[#3b82f633]' : ''}`}
              onClick={() => setSelected(s)}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-zinc-200 font-medium">{s.projectName}</span>
                <span className="font-mono text-[10px] text-zinc-600">{s.duration}</span>
              </div>
              <p className="font-mono text-[10px] text-zinc-600 mb-2">{s.startedAt}</p>
              <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2">{s.summary}</p>
            </Card>
          ))}
        </div>

        <div className="col-span-3">
          {selected ? (
            <div className="space-y-4">
              <SectionHeader title="Session Detail" />
              <Card className="p-4">
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 mb-4">
                  {[
                    ['Project', selected.projectName],
                    ['Branch', selected.branch],
                    ['Duration', selected.duration],
                    ['Start', selected.startedAt],
                    ['Start Commit', selected.startCommit],
                    ['End Commit', selected.endCommit],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-center gap-3">
                      <span className="font-mono text-[10px] text-zinc-600 w-24">{k}</span>
                      <span className="font-mono text-xs text-zinc-300">{v}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#1f1f24] pt-3 mb-3">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Summary</p>
                  <p className="text-xs text-zinc-400 leading-relaxed">{selected.summary}</p>
                </div>

                {selected.nextTask && (
                  <div className="border-t border-[#1f1f24] pt-3 mb-3">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Next Task</p>
                    <p className="text-xs text-zinc-400">{selected.nextTask}</p>
                  </div>
                )}

                {selected.memo && (
                  <div className="border-t border-[#1f1f24] pt-3">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Memo</p>
                    <p className="text-xs text-zinc-400 leading-relaxed">{selected.memo}</p>
                  </div>
                )}
              </Card>

              <Card className="p-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-3">Changed Files</p>
                <div className="space-y-1.5">
                  {selected.changedFiles.map((f) => (
                    <div key={f.path} className="flex items-center gap-2.5">
                      <ChangeBadge type={f.type} />
                      <span className="font-mono text-[10px] text-zinc-400">{f.path}</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-3">Commits</p>
                <div className="space-y-1.5">
                  {selected.commits.map((c) => (
                    <p key={c} className="font-mono text-[10px] text-zinc-400">{c}</p>
                  ))}
                </div>
              </Card>

              <button
                onClick={() => navigate('/code-map')}
                className="w-full font-mono text-xs py-2 rounded border border-[#3b82f633] text-[#3b82f6] bg-[#3b82f608] hover:bg-[#3b82f615] transition-colors"
              >
                View Changes on Code Map →
              </button>
            </div>
          ) : (
            <EmptyState message="Select a session" />
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Code Map Graph Component ─────────────────────────────────────────────────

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
    <div className="flex gap-4">
      <div className="flex-1">
        <Card className="overflow-hidden">
          <svg width="100%" viewBox="0 0 780 500" className="select-none">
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
                  className="cursor-pointer"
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
                    <text x="40" y="-6" className="font-mono" fontSize="10" fill="#fbbf24">★</text>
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
        <div className="flex items-center gap-4 mt-3 px-1">
          {Object.entries(NODE_COLORS).slice(0, 5).map(([type, color]) => (
            <div key={type} className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-sm" style={{ background: color }} />
              <span className="font-mono text-[9px] text-zinc-600 capitalize">{type}</span>
            </div>
          ))}
          <span className="font-mono text-[9px] text-zinc-700 ml-auto">Click node to inspect</span>
        </div>
      </div>

      {/* Node Detail Panel */}
      {selectedNode && (
        <div className="w-56 flex-shrink-0 space-y-3">
          <Card className="p-3">
            <div className="flex items-center justify-between mb-2">
              <Badge type={selectedNode.type} />
              <button onClick={() => setSelected(null)} className="text-zinc-600 hover:text-zinc-400">
                <Icon name="x" size={12} />
              </button>
            </div>
            <p className="font-mono text-sm font-semibold text-zinc-100 mb-1">{selectedNode.name}</p>
            <p className="font-mono text-[9px] text-zinc-600 leading-relaxed break-all">{selectedNode.path}</p>
          </Card>

          {uses.length > 0 && (
            <Card className="p-3">
              <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Uses</p>
              <div className="space-y-1.5">
                {(uses as CodeNode[]).map((n) => (
                  <div key={n.id} className="flex items-center gap-1.5" onClick={() => setSelected(n.id)}>
                    <span className="font-mono text-[9px] text-zinc-600">→</span>
                    <span className="font-mono text-xs cursor-pointer" style={{ color: NODE_COLORS[n.type] }}>{n.name}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {usedBy.length > 0 && (
            <Card className="p-3">
              <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Used By</p>
              <div className="space-y-1.5">
                {(usedBy as CodeNode[]).map((n) => (
                  <div key={n.id} className="flex items-center gap-1.5" onClick={() => setSelected(n.id)}>
                    <span className="font-mono text-[9px] text-zinc-600">←</span>
                    <span className="font-mono text-xs cursor-pointer" style={{ color: NODE_COLORS[n.type] }}>{n.name}</span>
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

// ─── Code Map Page ─────────────────────────────────────────────────────────────

function CodeMapPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [impactTarget, setImpactTarget] = useState<string | null>(null);
  const [tab, setTab] = useState<'graph' | 'impact'>('graph');

  const filteredNode = CODE_NODES.find(
    (n) => n.name.toLowerCase() === searchQuery.toLowerCase()
  );

  function bfsImpact(startId: string): string[] {
    const visited = new Set<string>();
    const queue = [startId];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const edge of CODE_EDGES) {
        if (edge.target === curr && !visited.has(edge.source)) {
          visited.add(edge.source);
          queue.push(edge.source);
        }
      }
    }
    return [...visited];
  }

  const impactIds = impactTarget ? bfsImpact(impactTarget) : [];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-mono text-lg font-semibold text-zinc-100">Code Map</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search class..."
              className="font-mono text-xs bg-[#111116] border border-[#1f1f24] rounded px-3 py-1.5 pr-8 text-zinc-300 placeholder-zinc-700 focus:outline-none focus:border-[#3b82f655] w-48"
            />
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-700">
              <Icon name="search" size={12} />
            </span>
          </div>
          <div className="flex items-center border border-[#1f1f24] rounded overflow-hidden">
            {(['graph', 'impact'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`font-mono text-xs px-3 py-1.5 transition-colors ${
                  tab === t ? 'bg-[#18181b] text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
                }`}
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
        <div className="grid grid-cols-5 gap-4">
          <div className="col-span-2">
            <SectionHeader title="Select Target Node" />
            <div className="space-y-1.5">
              {CODE_NODES.map((n) => (
                <Card
                  key={n.id}
                  className={`flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors ${impactTarget === n.id ? 'border-[#fbbf2433]' : ''}`}
                  onClick={() => setImpactTarget(impactTarget === n.id ? null : n.id)}
                >
                  <Badge type={n.type} />
                  <span className="font-mono text-xs text-zinc-300">{n.name}</span>
                </Card>
              ))}
            </div>
          </div>

          <div className="col-span-3">
            <SectionHeader title="Potentially Affected" />
            {impactTarget ? (
              <div>
                <Card className="p-3 mb-3 border-[#fbbf2433]">
                  <p className="font-mono text-[10px] text-[#fbbf24] mb-1">Target</p>
                  <p className="font-mono text-sm text-zinc-100">{CODE_NODES.find((n) => n.id === impactTarget)?.name}</p>
                </Card>
                <div className="space-y-1">
                  {impactIds.length > 0 ? (
                    impactIds.map((id) => {
                      const node = CODE_NODES.find((n) => n.id === id)!;
                      return (
                        <Card key={id} className="flex items-center gap-3 px-3 py-2">
                          <Badge type={node.type} />
                          <span className="font-mono text-xs text-zinc-300">{node.name}</span>
                          <span className="font-mono text-[9px] text-zinc-600 ml-auto">potentially affected</span>
                        </Card>
                      );
                    })
                  ) : (
                    <EmptyState message="No dependents found" />
                  )}
                </div>
                <p className="font-mono text-[9px] text-zinc-700 mt-3 leading-relaxed">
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

// ─── TODO Page ────────────────────────────────────────────────────────────────

function TodoPage() {
  const [todos, setTodos] = useState(TODOS);
  const [newText, setNewText] = useState('');

  const toggle = (id: string) =>
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const add = () => {
    if (!newText.trim()) return;
    setTodos((prev) => [
      { id: `t${Date.now()}`, text: newText, done: false, priority: 'medium', createdAt: '2026-10-01' },
      ...prev,
    ]);
    setNewText('');
  };

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="font-mono text-lg font-semibold text-zinc-100 mb-5">TODO</h1>

      <div className="flex gap-2 mb-5">
        <input
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Add a task..."
          className="flex-1 font-mono text-xs bg-[#111116] border border-[#1f1f24] rounded px-3 py-2 text-zinc-300 placeholder-zinc-700 focus:outline-none focus:border-[#3b82f655]"
        />
        <button
          onClick={add}
          className="font-mono text-xs px-4 py-2 rounded bg-[#3b82f6] text-white hover:bg-[#2563eb] transition-colors"
        >
          Add
        </button>
      </div>

      <div className="space-y-2">
        {['high', 'medium', 'low'].map((priority) => {
          const group = todos.filter((t) => t.priority === priority);
          if (!group.length) return null;
          return (
            <div key={priority}>
              <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-700 mb-2 px-1">{priority}</p>
              {group.map((t) => (
                <Card key={t.id} className="flex items-center gap-3 px-4 py-2.5 mb-1.5">
                  <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} className="accent-[#3b82f6]" />
                  <PriorityDot priority={t.priority} />
                  <span className={`flex-1 text-sm ${t.done ? 'line-through text-zinc-600' : 'text-zinc-300'}`}>{t.text}</span>
                  <span className="font-mono text-[10px] text-zinc-700">{t.createdAt}</span>
                </Card>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── API Notes ────────────────────────────────────────────────────────────────

function ApiNotesPage() {
  const [selected, setSelected] = useState<ApiNote | null>(API_NOTES[0]);

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-mono text-lg font-semibold text-zinc-100">API Notes</h1>
        <button className="flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded bg-[#3b82f610] text-[#3b82f6] border border-[#3b82f633] hover:bg-[#3b82f620]">
          <Icon name="plus" size={13} /> New
        </button>
      </div>
      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-2 space-y-1.5">
          {API_NOTES.map((a) => (
            <Card
              key={a.id}
              className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer ${selected?.id === a.id ? 'border-[#3b82f633]' : ''}`}
              onClick={() => setSelected(a)}
            >
              <MethodBadge method={a.method} />
              <div className="min-w-0">
                <p className="text-xs text-zinc-300 font-medium truncate">{a.name}</p>
                <p className="font-mono text-[10px] text-zinc-600 truncate">{a.endpoint}</p>
              </div>
            </Card>
          ))}
        </div>
        <div className="col-span-3">
          {selected ? (
            <Card className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <MethodBadge method={selected.method} />
                <span className="font-mono text-sm text-zinc-200">{selected.endpoint}</span>
              </div>
              <p className="text-xs text-zinc-400 mb-4 leading-relaxed">{selected.description}</p>
              {selected.body && (
                <div className="mb-3">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Request Body</p>
                  <pre className="font-mono text-[11px] bg-[#0a0a0c] border border-[#1f1f24] rounded p-3 text-zinc-400 overflow-x-auto">{selected.body}</pre>
                </div>
              )}
              {selected.response && (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Response</p>
                  <pre className="font-mono text-[11px] bg-[#0a0a0c] border border-[#1f1f24] rounded p-3 text-[#4ade80] overflow-x-auto">{selected.response}</pre>
                </div>
              )}
            </Card>
          ) : (
            <EmptyState message="Select an API entry" />
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Error Log ────────────────────────────────────────────────────────────────

function ErrorLogPage() {
  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-mono text-lg font-semibold text-zinc-100">Error Log</h1>
        <button className="flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded bg-[#3b82f610] text-[#3b82f6] border border-[#3b82f633] hover:bg-[#3b82f620]">
          <Icon name="plus" size={13} /> New
        </button>
      </div>
      <div className="space-y-3">
        {ERRORS.map((e) => (
          <Card key={e.id} className="p-4">
            <div className="flex items-start justify-between mb-2">
              <span className="text-sm font-medium text-zinc-100">{e.title}</span>
              <span className="font-mono text-[10px] text-[#4ade80] border border-[#4ade8033] px-1.5 py-0.5 rounded">
                Solved {e.solvedAt}
              </span>
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed mb-3">{e.description}</p>
            <div className="bg-[#0a0a0c] border border-[#1f1f24] rounded p-3 mb-3">
              <p className="font-mono text-[9px] uppercase tracking-widest text-zinc-600 mb-1.5">Solution</p>
              <p className="font-mono text-[11px] text-[#4ade80] leading-relaxed">{e.solution}</p>
            </div>
            <div className="flex flex-wrap gap-1">
              {e.tags.map((t) => (
                <span key={t} className="font-mono text-[9px] px-1.5 py-0.5 bg-[#18181b] text-zinc-500 rounded border border-[#2a2a30]">{t}</span>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Search ───────────────────────────────────────────────────────────────────

function SearchPage() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const results = query.length >= 2
    ? [
        ...PROJECTS.filter((p) => p.name.toLowerCase().includes(query.toLowerCase())).map((p) => ({
          type: 'project' as const, id: p.id, title: p.name, subtitle: p.projectPath, href: `/projects/${p.id}`,
        })),
        ...TODOS.filter((t) => t.text.toLowerCase().includes(query.toLowerCase())).map((t) => ({
          type: 'todo' as const, id: t.id, title: t.text, subtitle: t.createdAt, href: '/todo',
        })),
        ...ERRORS.filter((e) => e.title.toLowerCase().includes(query.toLowerCase())).map((e) => ({
          type: 'error' as const, id: e.id, title: e.title, subtitle: e.solvedAt, href: '/error-log',
        })),
        ...CODE_NODES.filter((n) => n.name.toLowerCase().includes(query.toLowerCase())).map((n) => ({
          type: 'node' as const, id: n.id, title: n.name, subtitle: n.path, href: '/code-map',
        })),
      ]
    : [];

  const TYPE_LABELS: Record<string, string> = { project: 'Project', todo: 'TODO', error: 'Error', node: 'Code Node' };

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="font-mono text-lg font-semibold text-zinc-100 mb-5">Search</h1>
      <div className="relative mb-5">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects, todos, errors, classes..."
          className="w-full font-mono text-sm bg-[#111116] border border-[#1f1f24] rounded px-4 py-2.5 pr-10 text-zinc-300 placeholder-zinc-700 focus:outline-none focus:border-[#3b82f655]"
          autoFocus
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-700">
          <Icon name="search" size={14} />
        </span>
      </div>
      {results.length > 0 ? (
        <div className="space-y-1.5">
          {results.map((r) => (
            <Card
              key={`${r.type}-${r.id}`}
              className="flex items-center gap-3 px-4 py-3 cursor-pointer"
              onClick={() => navigate(r.href)}
            >
              <span className="font-mono text-[9px] px-1.5 py-0.5 bg-[#18181b] text-zinc-500 rounded border border-[#2a2a30] shrink-0">
                {TYPE_LABELS[r.type]}
              </span>
              <span className="text-sm text-zinc-200 flex-1">{r.title}</span>
              <span className="font-mono text-[10px] text-zinc-600 truncate max-w-40">{r.subtitle}</span>
            </Card>
          ))}
        </div>
      ) : query.length >= 2 ? (
        <EmptyState message="No results" />
      ) : (
        <p className="font-mono text-xs text-zinc-700">Type at least 2 characters to search</p>
      )}
    </div>
  );
}

// ─── App Shell ────────────────────────────────────────────────────────────────

function Layout() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-[#09090b]">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/projects" element={<ProjectList />} />
          <Route path="/projects/new" element={<NewProjectPage />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/sessions" element={<Sessions />} />
          <Route path="/code-map" element={<CodeMapPage />} />
          <Route path="/todo" element={<TodoPage />} />
          <Route path="/api-notes" element={<ApiNotesPage />} />
          <Route path="/error-log" element={<ErrorLogPage />} />
          <Route path="/search" element={<SearchPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Layout />
    </HashRouter>
  );
}

