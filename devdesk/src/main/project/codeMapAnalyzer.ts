import { readdir, readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import type {
  CodeMapSnapshot,
  AnalyzedCodeNode,
} from "../../renderer/shared/types/codeMap";
import type { CodeEdge, NodeType } from "../../renderer/shared/types/models";

const extensions = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".java",
  ".kt",
  ".py",
  ".go",
  ".rs",
  ".cs",
]);
const ignored = new Set([
  "node_modules",
  ".git",
  ".vite",
  ".next",
  "dist",
  "build",
  "target",
  "coverage",
  "out",
  ".gradle",
  ".venv",
]);
const maxFiles = 1500;
const moduleExtensions = [".ts", ".tsx", ".js", ".jsx"];
const indexSuffixes = ["/index.ts", "/index.tsx", "/index.js", "/index.jsx"];
const configNames = ["tsconfig.json", "jsconfig.json"];
const maxConfigs = 12;

/** tsconfig/jsconfig 한 벌에서 읽은 경로 별칭. 모든 경로는 프로젝트 루트 기준 posix 문자열. */
interface AliasConfig {
  /** 설정 파일이 있는 폴더. 루트면 "" */
  dir: string;
  /** baseUrl 을 적용한 기준 폴더 */
  baseDir: string;
  /** baseUrl 이 지정돼 비상대 경로를 기준 폴더에서 찾을 수 있는지 */
  hasBaseUrl: boolean;
  patterns: { pattern: string; targets: string[] }[];
}

function classify(filePath: string): NodeType {
  const name = path.basename(filePath).toLowerCase();
  if (name.includes("controller")) return "controller";
  if (name.includes("repository")) return "repository";
  if (name.includes("service")) return "service";
  if (
    name.includes("component") ||
    filePath.endsWith(".tsx") ||
    filePath.endsWith(".jsx")
  )
    return "component";
  if (name.includes("interface")) return "interface";
  if (name.includes("model") || name.includes("entity")) return "entity";
  return "class";
}

/** tsconfig 은 주석과 끝 쉼표를 허용하므로 JSON.parse 전에 걷어낸다. */
function parseJsonc(text: string): Record<string, unknown> {
  const withoutComments = text.replace(
    /"(?:\\.|[^"\\])*"|(\/\/[^\n\r]*|\/\*[\s\S]*?\*\/)/g,
    (matched, comment) => (comment ? "" : matched),
  );
  return JSON.parse(withoutComments.replace(/,(\s*[}\]])/g, "$1"));
}

function toRootRelative(value: string): string {
  const normalized = path.posix.normalize(value.replace(/\\/g, "/"));
  return normalized === "." || normalized === "./" ? "" : normalized.replace(/\/$/, "");
}

/**
 * 설정 파일 하나를 읽고 extends·references 를 따라가며 별칭을 모은다.
 * 가까운 설정이 앞에 오도록 자신을 먼저 넣는다.
 */
async function collectAliasConfigs(
  rootPath: string,
  configRelative: string,
  seen: Set<string>,
  collected: AliasConfig[],
  depth = 0,
): Promise<void> {
  if (depth > 4 || collected.length >= maxConfigs || seen.has(configRelative))
    return;
  seen.add(configRelative);
  let parsed: Record<string, unknown>;
  try {
    parsed = parseJsonc(
      await readFile(path.join(rootPath, configRelative), "utf8"),
    );
  } catch {
    return;
  }
  const dir = toRootRelative(path.posix.dirname(configRelative));
  const options = (parsed.compilerOptions ?? {}) as Record<string, unknown>;
  const baseUrl = typeof options.baseUrl === "string" ? options.baseUrl : null;
  const rawPaths = (options.paths ?? {}) as Record<string, unknown>;
  const patterns = Object.entries(rawPaths)
    .filter(([, targets]) => Array.isArray(targets))
    .map(([pattern, targets]) => ({
      pattern,
      targets: (targets as unknown[]).filter(
        (target): target is string => typeof target === "string",
      ),
    }))
    .filter((entry) => entry.targets.length > 0)
    // 긴 패턴이 먼저 맞도록 정렬한다. TypeScript 도 가장 긴 접두사를 고른다.
    .sort((a, b) => b.pattern.length - a.pattern.length);
  if (baseUrl || patterns.length) {
    collected.push({
      dir,
      baseDir: toRootRelative(path.posix.join(dir, baseUrl ?? ".")),
      hasBaseUrl: Boolean(baseUrl),
      patterns,
    });
  }

  const next: string[] = [];
  const extended = parsed.extends;
  if (typeof extended === "string" && extended.startsWith("."))
    next.push(extended.endsWith(".json") ? extended : `${extended}.json`);
  if (Array.isArray(parsed.references))
    for (const reference of parsed.references) {
      const target = (reference as Record<string, unknown>)?.path;
      if (typeof target === "string")
        next.push(target.endsWith(".json") ? target : `${target}/tsconfig.json`);
    }
  for (const entry of next)
    await collectAliasConfigs(
      rootPath,
      toRootRelative(path.posix.join(dir, entry)),
      seen,
      collected,
      depth + 1,
    );
}

/** 루트와 한 단계 아래 폴더의 설정을 읽는다. 모노레포에서 frontend/tsconfig.json 을 놓치지 않기 위함. */
async function loadAliasConfigs(rootPath: string): Promise<AliasConfig[]> {
  const collected: AliasConfig[] = [];
  const seen = new Set<string>();
  const candidates = [...configNames];
  try {
    for (const entry of await readdir(rootPath, { withFileTypes: true }))
      if (entry.isDirectory() && !ignored.has(entry.name.toLowerCase()))
        for (const name of configNames)
          candidates.push(`${entry.name}/${name}`);
  } catch {
    // 루트를 못 읽으면 별칭 없이 진행한다.
  }
  for (const candidate of candidates)
    await collectAliasConfigs(rootPath, candidate, seen, collected);
  return collected;
}

function substitute(
  specifier: string,
  pattern: string,
  target: string,
): string | null {
  const star = pattern.indexOf("*");
  if (star < 0) return specifier === pattern ? target : null;
  const prefix = pattern.slice(0, star);
  const suffix = pattern.slice(star + 1);
  if (
    specifier.length < prefix.length + suffix.length ||
    !specifier.startsWith(prefix) ||
    !specifier.endsWith(suffix)
  )
    return null;
  const captured = specifier.slice(
    prefix.length,
    specifier.length - suffix.length,
  );
  return target.includes("*") ? target.replace("*", captured) : target;
}

/** 비상대 import 를 별칭·baseUrl 로 풀어 후보 경로를 만든다. 가까운 설정부터 시도한다. */
function aliasCandidates(
  specifier: string,
  fromDir: string,
  configs: AliasConfig[],
): string[] {
  const ordered = [...configs].sort((a, b) => {
    const score = (config: AliasConfig) =>
      config.dir === "" || `${fromDir}/`.startsWith(`${config.dir}/`)
        ? config.dir.length + 1
        : 0;
    return score(b) - score(a);
  });
  const candidates: string[] = [];
  for (const config of ordered) {
    let matched = false;
    for (const { pattern, targets } of config.patterns)
      for (const target of targets) {
        const replaced = substitute(specifier, pattern, target);
        if (replaced === null) continue;
        matched = true;
        candidates.push(
          path.posix.normalize(path.posix.join(config.baseDir, replaced)),
        );
      }
    if (!matched && config.hasBaseUrl)
      candidates.push(
        path.posix.normalize(path.posix.join(config.baseDir, specifier)),
      );
  }
  return candidates;
}

function resolveFile(base: string, filePaths: Set<string>): string | undefined {
  return [
    base,
    ...moduleExtensions.map((extension) => base + extension),
    ...indexSuffixes.map((suffix) => base + suffix),
  ].find((candidate) => filePaths.has(candidate));
}

export async function analyzeCodeMap(
  folderPath: string,
): Promise<CodeMapSnapshot> {
  if (!folderPath?.trim()) throw new Error("프로젝트 폴더 경로가 필요합니다.");
  if (!(await stat(folderPath)).isDirectory())
    throw new Error("프로젝트 폴더를 찾을 수 없습니다.");
  const nodes: AnalyzedCodeNode[] = [];
  const contents = new Map<string, string>();
  const pending = [{ dir: folderPath, depth: 0 }];
  let partial = false;
  while (pending.length && nodes.length < maxFiles) {
    const current = pending.pop()!;
    let entries;
    try {
      entries = await readdir(current.dir, { withFileTypes: true });
    } catch {
      partial = true;
      continue;
    }
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      const fullPath = path.join(current.dir, entry.name);
      if (entry.isDirectory()) {
        if (!ignored.has(entry.name.toLowerCase())) {
          if (current.depth < 8)
            pending.push({ dir: fullPath, depth: current.depth + 1 });
          else partial = true;
        }
        continue;
      }
      if (
        !entry.isFile() ||
        !extensions.has(path.extname(entry.name).toLowerCase())
      )
        continue;
      try {
        const fileStat = await stat(fullPath);
        if (fileStat.size > 256 * 1024) {
          partial = true;
          continue;
        }
        const source = await readFile(fullPath, "utf8");
        const relative = path
          .relative(folderPath, fullPath)
          .replace(/\\/g, "/");
        nodes.push({
          id: relative,
          name: entry.name,
          path: relative,
          type: classify(relative),
          x: 0,
          y: 0,
          lineCount: source.split(/\r?\n/).length,
          modifiedAt: fileStat.mtime.toISOString(),
        });
        contents.set(relative, source);
      } catch {
        partial = true;
      }
      if (nodes.length >= maxFiles) {
        partial = true;
        break;
      }
    }
  }
  if (pending.length) partial = true;
  nodes.sort((a, b) => a.path.localeCompare(b.path));
  const filePaths = new Set(nodes.map((node) => node.path));
  const aliasConfigs = await loadAliasConfigs(folderPath);
  const edges: CodeEdge[] = [];
  const seen = new Set<string>();
  for (const node of nodes) {
    if (!/\.[jt]sx?$/.test(node.path)) continue;
    const source = contents.get(node.path) ?? "";
    const imports = source.matchAll(
      /(?:import|export)\s+(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)|import\(\s*['"]([^'"]+)['"]\s*\)/g,
    );
    const fromDir = path.posix.dirname(node.path);
    for (const match of imports) {
      const specifier = match[1] ?? match[2] ?? match[3];
      const bases = specifier.startsWith(".")
        ? [path.posix.normalize(path.posix.join(fromDir, specifier))]
        : aliasCandidates(specifier, fromDir, aliasConfigs);
      let target: string | undefined;
      for (const base of bases) {
        target = resolveFile(base, filePaths);
        if (target) break;
      }
      if (!target || target === node.id) continue;
      const key = `${node.id}\0${target}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push({ source: node.id, target, relation: "import" });
      }
    }
  }
  return { nodes, edges, partial };
}

export async function readCodePreview(
  folderPath: string,
  relativePath: string,
): Promise<string> {
  const root = await realpath(folderPath);
  const filePath = await realpath(path.resolve(root, relativePath));
  if (
    !filePath.startsWith(root + path.sep) ||
    !extensions.has(path.extname(filePath).toLowerCase())
  )
    throw new Error("유효하지 않은 파일 경로입니다.");
  const fileStat = await stat(filePath);
  if (!fileStat.isFile() || fileStat.size > 256 * 1024)
    throw new Error("파일을 미리 볼 수 없습니다.");
  return (await readFile(filePath, "utf8"))
    .split(/\r?\n/)
    .slice(0, 80)
    .join("\n");
}
