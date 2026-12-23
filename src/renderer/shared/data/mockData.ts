import type { Project, Session, Todo, ErrorEntry, ApiNote, CodeNode, CodeEdge } from '../types/models';

export const PROJECTS: Project[] = [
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

export const SESSIONS: Session[] = [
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

export const TODOS: Todo[] = [
  { id: 't1', projectId: 'p1', text: 'Poison damage 구현', done: false, priority: 'high', createdAt: '2026-09-30' },
  { id: 't2', projectId: 'p1', text: 'Sleep 상태 구현', done: false, priority: 'high', createdAt: '2026-09-30' },
  { id: 't3', projectId: 'p1', text: 'BattleService 테스트 작성', done: false, priority: 'medium', createdAt: '2026-09-30' },
  { id: 't4', projectId: 'p2', text: 'Tree-sitter 바인딩 연결', done: false, priority: 'high', createdAt: '2026-09-29' },
  { id: 't5', projectId: 'p2', text: 'Cytoscape 렌더링 기본', done: false, priority: 'medium', createdAt: '2026-09-29' },
  { id: 't6', projectId: 'p2', text: 'Session ↔ Code Map 연동', done: true, priority: 'medium', createdAt: '2026-09-28' },
];

export const ERRORS: ErrorEntry[] = [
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

export const API_NOTES: ApiNote[] = [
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

export const CODE_NODES: CodeNode[] = [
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

export const CODE_EDGES: CodeEdge[] = [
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
