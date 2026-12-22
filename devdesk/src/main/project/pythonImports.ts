import path from "node:path";

export interface PythonImport {
  /** 앞에 붙은 점의 수. 0 이면 절대 import */
  level: number;
  /** from 뒤의 모듈 이름. from . import x 면 "" */
  module: string;
  /** from 으로 가져온 이름. import a.b 형태면 비어 있다. */
  names: string[];
  /** if TYPE_CHECKING: 안에 있어 실행할 때는 돌지 않는지 */
  typeOnly: boolean;
}

/** 주석과 세 따옴표 문자열을 비운다. 그 안의 예시 코드를 import 로 읽지 않기 위함이다. */
function stripPython(source: string): string {
  return source
    .replace(/\r\n?/g, "\n")
    .replace(
      /("""|''')[\s\S]*?\1|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#[^\n]*/g,
      (matched, triple) => (triple ? '""' : matched.startsWith("#") ? "" : matched),
    )
    .replace(/\\\n/g, " ");
}

/** if TYPE_CHECKING: 블록이 차지하는 글자 구간 */
function typeCheckingRanges(code: string): [number, number][] {
  const ranges: [number, number][] = [];
  for (const match of code.matchAll(/^([ \t]*)if[ \t]+(?:\w+\.)?TYPE_CHECKING[ \t]*:[^\n]*\n/gm)) {
    const start = (match.index ?? 0) + match[0].length;
    let end = start;
    for (const line of code.slice(start).split("\n")) {
      const indent = line.length - line.trimStart().length;
      if (line.trim() && indent <= match[1].length) break;
      end += line.length + 1;
    }
    ranges.push([start, end]);
  }
  return ranges;
}

const importedNames = (text: string) =>
  text
    .replace(/[()]/g, "")
    .split(",")
    .map((name) => name.trim().split(/\s+as\s+/)[0])
    .filter(Boolean);

/**
 * import 문과 import_module("이름") 을 읽는다.
 * 이름이 변수나 f-string 이면 실행해야 알 수 있으므로 개수만 센다.
 */
export function parsePythonImports(source: string): {
  imports: PythonImport[];
  dynamicCount: number;
} {
  const code = stripPython(source);
  const typeRanges = typeCheckingRanges(code);
  const imports: PythonImport[] = [];
  let dynamicCount = 0;

  for (const match of code.matchAll(
    /^[ \t]*(?:from[ \t]+(\.*)[ \t]*([\p{L}\p{N}_.]*)[ \t]+import[ \t]*(\([^)]*\)|[^\n;]*)|import[ \t]+([^\n;]+))/gmu,
  )) {
    const position = match.index ?? 0;
    const typeOnly = typeRanges.some(([start, end]) => position >= start && position < end);
    if (match[4] !== undefined)
      for (const module of importedNames(match[4]))
        imports.push({ level: 0, module, names: [], typeOnly });
    else
      imports.push({
        level: match[1].length,
        module: match[2],
        names: importedNames(match[3]),
        typeOnly,
      });
  }

  for (const match of code.matchAll(
    /(def[ \t]+)?\b(?:import_module|__import__)\(\s*(?:"([^"\n]*)"|'([^'\n]*)')?/g,
  )) {
    if (match[1]) continue;
    const name = match[2] ?? match[3];
    if (!name) {
      dynamicCount += 1;
      continue;
    }
    const level = name.length - name.replace(/^\.+/, "").length;
    imports.push({ level, module: name.slice(level), names: [], typeOnly: false });
  }
  return { imports, dynamicCount };
}

/** import 가 가리키는 프로젝트 안의 파일들. 표준, 외부 라이브러리면 비어 있다. */
export function resolvePythonImport(
  item: PythonImport,
  fromPath: string,
  filePaths: ReadonlySet<string>,
): string[] {
  const join = (...parts: string[]) => parts.filter(Boolean).join("/");
  const moduleFile = (base: string) =>
    [`${base}.py`, join(base, "__init__.py")].find((candidate) => filePaths.has(candidate));
  const parent = (dir: string) => (dir.includes("/") ? path.posix.dirname(dir) : "");
  const modulePath = item.module.split(".").filter(Boolean).join("/");

  const targetsIn = (base: string): string[] => {
    const target = join(base, modulePath);
    const own = moduleFile(target);
    if (item.names.length === 0) return own ? [own] : [];
    // from 패키지 import 이름: 이름이 파일이면 그 파일, 아니면 패키지 안의 값이다.
    const found = item.names.map((name) => moduleFile(join(target, name)) ?? own);
    return [...new Set(found.filter((file): file is string => file !== undefined))];
  };

  const fromDir = path.posix.dirname(fromPath) === "." ? "" : path.posix.dirname(fromPath);
  if (item.level > 0) {
    let base = fromDir;
    for (let step = 1; step < item.level; step += 1) {
      if (!base) return [];
      base = parent(base);
    }
    return targetsIn(base);
  }

  // 패키지 안의 파일은 옆 파일을 절대 import 로 부르지 않는다. 패키지 바깥 폴더부터 찾는다.
  // 옆에 logging.py 가 있어도 import logging 을 그 파일로 잇지 않기 위함이다.
  let base = fromDir;
  while (base && filePaths.has(join(base, "__init__.py"))) base = parent(base);
  for (;;) {
    const targets = targetsIn(base);
    if (targets.length > 0 || !base) return targets;
    base = parent(base);
  }
}
