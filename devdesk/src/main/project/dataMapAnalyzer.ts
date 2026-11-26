import { readFile, readdir, realpath, stat } from "node:fs/promises";
import path from "node:path";
import type { JsonReferenceRule } from "../../renderer/shared/types/dataMap";
import { buildDataMapSnapshot, type JsonDocument } from "./dataMapAnalysis";

const IGNORE_DIRS = new Set([
  ".devdesk",
  ".git",
  "node_modules",
  "dist",
  "build",
  "out",
  "coverage",
  ".next",
  ".vite",
  "target",
  ".gradle",
  ".bin"
]);
const EXCLUDE_FILES = new Set([
  "package-lock.json",
  "npm-shrinkwrap.json",
  "pnpm-lock.json",
  "yarn.lock.json",
]);
const CONFIG_FILES = new Set([
  "package.json",
  "tsconfig.json",
  "jsconfig.json",
  "settings.json",
  "launch.json",
]);
const MAX_DEPTH = 16;
const MAX_FILES = 500;
const MAX_BYTES = 2 * 1024 * 1024;

function withinRoot(root: string, candidate: string) {
  const relative = path.relative(root, candidate);
  return (
    relative === "" ||
    (relative !== ".." &&
      !relative.startsWith(`..${path.sep}`) &&
      !path.isAbsolute(relative))
  );
}

export async function analyzeDataMap(
  projectId: string,
  projectPath: string,
  savedRules: JsonReferenceRule[] = [],
) {
  const root = await realpath(projectPath);
  if (!(await stat(root)).isDirectory())
    throw new Error("프로젝트 폴더가 아닙니다.");
  const documents: JsonDocument[] = [];
  const issues: string[] = [];
  const dirs = [{ location: root, depth: 0 }];
  while (dirs.length && documents.length < MAX_FILES) {
    const current = dirs.pop();
    if (!current) break;
    let entries;
    try {
      entries = await readdir(current.location, { withFileTypes: true });
    } catch {
      issues.push(
        `${path.relative(root, current.location)} 폴더를 읽지 못했습니다.`,
      );
      continue;
    }
    for (const entry of entries) {
      const location = path.join(current.location, entry.name);
      if (entry.isSymbolicLink()) {
        if (entry.name.toLowerCase().endsWith(".json"))
          documents.push({
            id: path.relative(root, location).replaceAll(path.sep, "/"),
            name: entry.name,
            status: "excluded",
            category: "data",
            issue: "심볼릭 링크는 분석하지 않습니다.",
          });
        continue;
      }
      if (entry.isDirectory()) {
        if (IGNORE_DIRS.has(entry.name.toLowerCase())) continue;
        if (current.depth >= MAX_DEPTH) {
          issues.push(`${path.relative(root, location)}: 분석 깊이 제한`);
          continue;
        }
        dirs.push({ location, depth: current.depth + 1 });
        continue;
      }
      if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".json"))
        continue;
      const id = path.relative(root, location).replaceAll(path.sep, "/");
      const name = entry.name.toLowerCase();
      const category = EXCLUDE_FILES.has(name)
        ? "dependency"
        : CONFIG_FILES.has(name)
          ? "configuration"
          : "data";
      const base = { id, name: entry.name, category } as const;
      if (category === "dependency") {
        documents.push({
          ...base,
          status: "excluded",
          issue: "의존성 파일은 기본 분석에서 제외됩니다.",
        });
        continue;
      }
      try {
        const resolved = await realpath(location);
        if (!withinRoot(root, resolved)) {
          documents.push({
            ...base,
            status: "excluded",
            issue: "프로젝트 밖의 파일입니다.",
          });
          continue;
        }
        if ((await stat(resolved)).size > MAX_BYTES) {
          documents.push({
            ...base,
            status: "too-large",
            issue: "파일이 2 MB를 초과합니다.",
          });
          continue;
        }
        const content = await readFile(resolved, "utf8");
        try {
          documents.push({
            ...base,
            status: "analyzed",
            issue: null,
            value: JSON.parse(content),
          });
        } catch {
          documents.push({
            ...base,
            status: "invalid-json",
            issue: "JSON 문법이 올바르지 않습니다.",
          });
        }
      } catch {
        documents.push({
          ...base,
          status: "read-error",
          issue: "파일을 읽지 못했습니다.",
        });
      }
      if (documents.length >= MAX_FILES) break;
    }
  }
  if (dirs.length || documents.length >= MAX_FILES)
    issues.push("일부 파일은 분석 개수 제한으로 제외되었습니다.");

  const knownIds = new Set(documents.map((document) => document.id));
  const allRules = savedRules;
  const validRules = allRules.flatMap((rule) => {
    const pattern = new RegExp(
      `^${rule.sourceFileId
        .split("*")
        .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("[^/]*")}$`,
    );
    const sources = [...knownIds].filter((id) => pattern.test(id));
    const target = documents.find(
      (document) => document.id === rule.targetFileId,
    );
    if (!target || sources.length === 0) {
      issues.push(
        `참조 규칙 ${rule.id}: 출발 또는 대상 파일을 찾지 못했습니다.`,
      );
      return [];
    }
    if (target.status !== "analyzed") {
      issues.push(`참조 규칙 ${rule.id}: 대상 파일을 분석할 수 없습니다.`);
      return [];
    }
    return sources.flatMap((sourceFileId) => {
      const source = documents.find((document) => document.id === sourceFileId);
      if (!source || source.status !== "analyzed") {
        issues.push(
          `참조 규칙 ${rule.id}: ${sourceFileId} 파일을 분석할 수 없습니다.`,
        );
        return [];
      }
      return [{ ...rule, sourceFileId }];
    });
  });
  const snapshot = buildDataMapSnapshot(projectId, documents, validRules);
  return {
    ...snapshot,
    rules: allRules,
    issues,
    partial: snapshot.partial || issues.length > 0,
  };
}
