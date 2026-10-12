import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import type { ProjectAnalysis } from '../../renderer/shared/types/projectAnalysis';

// 분석에서 제외할 폴더
const IGNORE_DIRS = new Set([
  'node_modules',
  '.git',
  '.vite',
  '.next',
  '.gradle',
  '.venv',
  'dist',
  'build',
  'target',
  'coverage',
  'out',
  '__pycache__',
]);

// 소스코드 확장자
const SOURCE_EXTENSIONS: Record<string, string> = {
  '.ts': 'TypeScript',
  '.tsx': 'TypeScript',
  '.js': 'JavaScript',
  '.jsx': 'JavaScript',
  '.java': 'Java',
  '.kt': 'Kotlin',
  '.py': 'Python',
  '.go': 'Go',
  '.rs': 'Rust',
  '.cs': 'C#',
};

// 주요 설정 파일
const KEY_FILES: Record<string, string> = {
  'package.json': 'Node.js 프로젝트 설정',
  'pom.xml': 'Maven 설정',
  'build.gradle': 'Gradle 설정',
  'build.gradle.kts': 'Gradle Kotlin 설정',
  'tsconfig.json': 'TypeScript 설정',
  'vite.config.ts': 'Vite 설정',
  'vite.config.mts': 'Vite 설정',
  'package-lock.json': 'npm 잠금 파일',
  'pnpm-lock.yaml': 'pnpm 잠금 파일',
  'yarn.lock': 'Yarn 잠금 파일',
  'pyproject.toml': 'Python 프로젝트 설정',
  'requirements.txt': 'Python 의존성 목록',
  'Cargo.toml': 'Rust 프로젝트 설정',
  'go.mod': 'Go 모듈 설정',
};

const MAX_FILES = 10000;
const MAX_DEPTH = 8;

export async function analyzeProject(
  folderPath: string
): Promise<ProjectAnalysis> {
  if (typeof folderPath !== 'string' || !folderPath.trim()) {
    throw new Error('프로젝트 폴더 경로가 필요합니다.');
  }

  const rootInfo = await stat(folderPath);

  if (!rootInfo.isDirectory()) {
    throw new Error('유효한 프로젝트 폴더가 아닙니다.');
  }

  const techStack = new Set<string>();
  const buildTools = new Set<string>();
  const keyFiles: ProjectAnalysis['keyFiles'] = [];

  let sourceFiles = 0;
  let jsonFiles = 0;
  let totalFiles = 0;
  let partial = false;

  const dirs = [{ dir: folderPath, depth: 0 }];

  while (dirs.length > 0 && totalFiles < MAX_FILES) {
    const current = dirs.pop()!;

    let entries;

    try {
      entries = await readdir(current.dir, {
        withFileTypes: true,
      });
    } catch (error) {
      if (current.dir === folderPath) throw error;
      partial = true;
      continue;
    }

    for (const entry of entries) {
      // 심볼릭 링크는 따라가지 않음
      if (entry.isSymbolicLink()) continue;

      const fullPath = path.join(current.dir, entry.name);

      if (entry.isDirectory()) {
        if (IGNORE_DIRS.has(entry.name.toLowerCase())) {
          continue;
        }

        if (current.depth < MAX_DEPTH) {
          dirs.push({
            dir: fullPath,
            depth: current.depth + 1,
          });
        } else {
          partial = true;
        }

        continue;
      }

      if (!entry.isFile()) continue;

      totalFiles++;

      const name = entry.name.toLowerCase();
      const ext = path.extname(name);
      const language = SOURCE_EXTENSIONS[ext];

      if (language) {
        sourceFiles++;
        techStack.add(language);
      }

      if (ext === '.json') {
        jsonFiles++;
      }

      if (KEY_FILES[name] && keyFiles.length < 20) {
        keyFiles.push({
          path: path.relative(folderPath, fullPath),
          description: KEY_FILES[name],
        });
      }

      // 빌드 도구 감지
      if (name === 'pom.xml') buildTools.add('Maven');

      if (
        name === 'build.gradle' ||
        name === 'build.gradle.kts'
      ) {
        buildTools.add('Gradle');
      }

      if (name === 'package-lock.json') {
        buildTools.add('npm');
      }

      if (name === 'pnpm-lock.yaml') {
        buildTools.add('pnpm');
      }

      if (name === 'yarn.lock') {
        buildTools.add('Yarn');
      }

      if (name.startsWith('vite.config.')) {
        techStack.add('Vite');
      }

      // package.json으로 프레임워크 감지
      if (name === 'package.json') {
        try {
          const fileInfo = await stat(fullPath);

          if (fileInfo.size <= 256 * 1024) {
            const content = await readFile(fullPath, 'utf8');
            const pkg = JSON.parse(content);

            const deps = {
              ...pkg.dependencies,
              ...pkg.devDependencies,
            };

            if (deps.react) techStack.add('React');
            if (deps.electron) techStack.add('Electron');
            if (deps.next) techStack.add('Next.js');
            if (deps.vue) techStack.add('Vue');
            if (deps.express) techStack.add('Express');
            if (deps.typescript) techStack.add('TypeScript');
          }
        } catch {
          // 읽을 수 없거나 잘못된 JSON은 건너뜀
          partial = true;
        }
      }

      // Spring Boot 감지
      if (
        name === 'pom.xml' ||
        name === 'build.gradle' ||
        name === 'build.gradle.kts'
      ) {
        try {
          const fileInfo = await stat(fullPath);

          if (fileInfo.size <= 256 * 1024) {
            const content = await readFile(fullPath, 'utf8');

            if (
              content.includes('spring-boot') ||
              content.includes('org.springframework.boot')
            ) {
              techStack.add('Spring Boot');
            }
          }
        } catch {
          partial = true;
        }
      }

      if (totalFiles >= MAX_FILES) {
        partial = true;
        break;
      }
    }
  }

  if (dirs.length > 0) partial = true;

  return {
    techStack: [...techStack].sort(),
    keyFiles,
    stats: {
      sourceFiles,
      jsonFiles,
      totalFiles,
    },
    buildTools: [...buildTools].sort(),
    partial,
  };
}