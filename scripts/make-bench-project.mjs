/**
 * 코드 맵 분석 시간을 재기 위한 시험용 프로젝트를 만든다.
 * 파일 수와 관계 수가 정해져 있어 속도와 분석 결과를 함께 확인할 수 있다.
 *
 * 실행: node scripts/make-bench-project.mjs [만들 폴더]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = process.argv[2] ?? "C:\\bench";
const sizes = [100, 500, 1500];
const filesPerFolder = 50;
const functionsPerFile = 30;

const folderOf = (index) => `mod${Math.floor(index / filesPerFolder)}`;

function fileSource(index) {
  // 앞 번호의 파일 3개만 가져온다. 뒤 번호는 가져오지 않으므로 순환이 없다.
  const imports = [index - 1, index - 2, index - 3]
    .filter((target) => target >= 0)
    .map((target) => `import { value${target} } from "../${folderOf(target)}/file${target}";`);
  // 실제 파일처럼 읽을 분량을 채운다.
  const functions = Array.from(
    { length: functionsPerFile },
    (_, n) => `export function fn${index}_${n}(x: number) {\n  return x + ${n};\n}`,
  );
  return [...imports, `export const value${index} = ${index};`, ...functions, ""].join("\n");
}

for (const size of sizes) {
  for (let index = 0; index < size; index += 1) {
    const folder = path.join(root, String(size), "src", folderOf(index));
    mkdirSync(folder, { recursive: true });
    writeFileSync(path.join(folder, `file${index}.ts`), fileSource(index));
  }
  // 처음 세 파일은 가져올 앞 파일이 모자라서 6개가 빠진다.
  console.log(`${size}개 생성. 분석 결과의 관계는 ${size * 3 - 6}개여야 한다.`);
}
