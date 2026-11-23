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
  const edges: CodeEdge[] = [];
  const seen = new Set<string>();
  for (const node of nodes) {
    if (!/\.[jt]sx?$/.test(node.path)) continue;
    const source = contents.get(node.path) ?? "";
    const imports = source.matchAll(
      /(?:import|export)\s+(?:[^'";]*?\s+from\s+)?['"](\.[^'"]+)['"]|require\(\s*['"](\.[^'"]+)['"]\s*\)|import\(\s*['"](\.[^'"]+)['"]\s*\)/g,
    );
    for (const match of imports) {
      const specifier = match[1] ?? match[2] ?? match[3];
      const base = path.posix.normalize(
        path.posix.join(path.posix.dirname(node.path), specifier),
      );
      const target = [
        base,
        ...[".ts", ".tsx", ".js", ".jsx"].map((ext) => base + ext),
        ...["/index.ts", "/index.tsx", "/index.js", "/index.jsx"].map(
          (suffix) => base + suffix,
        ),
      ].find((candidate) => filePaths.has(candidate));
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
