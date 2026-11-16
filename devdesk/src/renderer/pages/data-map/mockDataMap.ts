export interface DataFile {
  id: string;
  name: string;
  count: number;
  x: number;
  y: number;
  sample: Record<string, unknown>;
}

export interface FileReference {
  source: string;
  target: string;
  fields: string;
  count: number;
  label: string;
}

export const DATA_FILES: DataFile[] = [
  {
    id: "monsters",
    name: "monsters.json",
    count: 36,
    x: 350,
    y: 235,
    sample: {
      id: 1,
      name: "슬라임",
      type: "일반",
      level: 1,
      hp: 30,
      mp: 10,
      skillIds: [101, 102],
      dropItemIds: [301],
      spawnMapId: 12,
    },
  },
  {
    id: "skills",
    name: "skills.json",
    count: 52,
    x: 350,
    y: 75,
    sample: { id: 101, name: "독 공격", damage: 12, cooldown: 2 },
  },
  {
    id: "items",
    name: "items.json",
    count: 120,
    x: 605,
    y: 235,
    sample: { id: 301, name: "슬라임 젤리", type: "재료" },
  },
  {
    id: "battles",
    name: "battles.json",
    count: 18,
    x: 95,
    y: 235,
    sample: { id: 1, monsterId: 1, reward: 50 },
  },
  {
    id: "maps",
    name: "maps.json",
    count: 24,
    x: 350,
    y: 405,
    sample: { id: 12, name: "숲길", region: "북부" },
  },
  {
    id: "dropTables",
    name: "dropTables.json",
    count: 15,
    x: 605,
    y: 365,
    sample: { id: 301, itemId: 301, chance: 0.2 },
  },
  {
    id: "npcs",
    name: "npcs.json",
    count: 10,
    x: 0,
    y: 0,
    sample: { id: 1, name: "상인" },
  },
  {
    id: "quests",
    name: "quests.json",
    count: 22,
    x: 0,
    y: 0,
    sample: { id: 1, name: "첫 임무", npcId: 1 },
  },
];

export const FILE_REFERENCES: FileReference[] = [
  {
    source: "monsters",
    target: "skills",
    fields: "skillId, skillIds",
    count: 36,
    label: "스킬 참조",
  },
  {
    source: "monsters",
    target: "items",
    fields: "dropItemId, dropItemIds",
    count: 28,
    label: "드롭 아이템 참조",
  },
  {
    source: "monsters",
    target: "maps",
    fields: "spawnMapId",
    count: 18,
    label: "출현 맵 참조",
  },
  {
    source: "monsters",
    target: "dropTables",
    fields: "dropTableId",
    count: 15,
    label: "드롭 테이블 참조",
  },
  {
    source: "battles",
    target: "monsters",
    fields: "monsterId, monsterIds",
    count: 18,
    label: "몬스터 참조",
  },
  {
    source: "quests",
    target: "npcs",
    fields: "npcId",
    count: 10,
    label: "NPC 참조",
  },
];

export const MONSTER_ROWS = [
  { id: 1, name: "슬라임", type: "일반", level: 1 },
  { id: 2, name: "슬라임(독)", type: "일반", level: 2 },
  { id: 3, name: "늑대", type: "일반", level: 3 },
  { id: 4, name: "고블린", type: "일반", level: 2 },
  { id: 5, name: "고블린 전사", type: "일반", level: 4 },
];
