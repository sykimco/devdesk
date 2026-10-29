export interface MockCommit {
  id: string;
  message: string;
  author: string;
  age: string;
  head?: boolean;
}

export interface MockFile {
  name: string;
  path: string;
  status: "M" | "A";
}

export const mockCommits: MockCommit[] = [
  {
    id: "a3f8c2d",
    message: "feat: 전투 상태 이상 시스템 구현",
    author: "sykim",
    age: "3일 전",
    head: true,
  },
  {
    id: "7d4e9a1",
    message: "fix: 상태이상 데미지 중첩 버그 수정",
    author: "sykim",
    age: "4일 전",
  },
  {
    id: "5b9a1f3",
    message: "refactor: BattleService 구조 개선",
    author: "sykim",
    age: "5일 전",
  },
  {
    id: "3c2d3e7",
    message: "docs: 전투 시스템 설계 문서 추가",
    author: "sykim",
    age: "6일 전",
  },
  {
    id: "9e7b0c1",
    message: "feat: 몬스터 AI 패턴 구현",
    author: "sykim",
    age: "1주 전",
  },
  {
    id: "4f1a6d5",
    message: "chore: 불필요한 주석 정리",
    author: "sykim",
    age: "1주 전",
  },
];

export const mockFiles: MockFile[] = [
  {
    name: "BattleService.java",
    path: "src/game/battle/service/BattleService.java",
    status: "M",
  },
  {
    name: "StatusEffect.java",
    path: "src/game/battle/StatusEffect.java",
    status: "M",
  },
  { name: "Monster.java", path: "src/game/monster/Monster.java", status: "A" },
  {
    name: "BattleServiceTest.java",
    path: "src/test/BattleServiceTest.java",
    status: "M",
  },
];

export const mockDiff = [
  {
    line: "42",
    text: "public void applyStatusEffect(Monster monster, StatusEffect effect) {",
    kind: "context",
  },
  { line: "43", text: "  if (effect == null) return;", kind: "context" },
  { line: "12", text: "- monster.addStatusEffect(effect);", kind: "removed" },
  {
    line: "13",
    text: "+ // 기존 동일한 상태 이상이 있을 경우 중첩 처리",
    kind: "added",
  },
  {
    line: "13",
    text: "+ Optional<StatusEffect> existing = monster.getStatusEffects()",
    kind: "added",
  },
  {
    line: "13",
    text: "+   .stream().filter(item -> item.getType() == effect.getType())",
    kind: "added",
  },
  { line: "13", text: "+   .findFirst();", kind: "added" },
  { line: "13", text: "+ if (existing.isPresent()) {", kind: "added" },
  { line: "13", text: "+   existing.get().stack();", kind: "added" },
  { line: "13", text: "+ } else {", kind: "added" },
  { line: "13", text: "+   monster.addStatusEffect(effect);", kind: "added" },
  { line: "13", text: "+ }", kind: "added" },
  {
    line: "54",
    text: 'log.info("상태 이상 적용: {}", effect.getType());',
    kind: "context",
  },
  { line: "55", text: "}", kind: "context" },
] as const;
