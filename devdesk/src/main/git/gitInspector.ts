import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { stat } from "node:fs/promises";
import type { GitInfo, GitOverview, GitStatus } from "../../renderer/shared/types/git";

const execFileAsync = promisify(execFile);

async function runGit(
  folderPath: string,
  args: string[],
): Promise<string | null> {
  try {
    const { stdout } = await execFileAsync("git", args, {
      cwd: folderPath,
      windowsHide: true,
      timeout: 5000,
      maxBuffer: 4 * 1024 * 1024,
    });

    return stdout.trim();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new Error("Git 실행 파일을 찾을 수 없습니다.");
    }

    return null;
  }
}

/** 빠른 쪽. git status 를 기다리지 않는다. */
export async function readGitOverview(
  folderPath: string,
): Promise<GitOverview> {
  const info = await inspectGit(folderPath);
  if (!info.isRepo) {
    return { info, commits: [], branchCount: 0, contributorCount: 0, commitDates: [] };
  }

  const [log, branches, authors, dates] = await Promise.all([
    runGit(folderPath, [
      "log",
      "-n",
      "20",
      "--date=iso-strict",
      "--format=%H%x1f%h%x1f%s%x1f%an%x1f%aI%x1e",
    ]),
    runGit(folderPath, ["for-each-ref", "--format=%(refname:short)", "refs/heads"]),
    runGit(folderPath, ["log", "-n", "500", "--format=%aN <%aE>"]),
    runGit(folderPath, ["log", "--since=12 weeks ago", "--format=%as"]),
  ]);

  const commits = (log ?? "")
    .split("\x1e")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [hash, shortHash, message, author, date] = entry.split("\x1f");
      return { hash, shortHash, message, author, date };
    });

  return {
    info,
    commits,
    branchCount: branches ? branches.split("\n").filter(Boolean).length : 0,
    contributorCount: new Set((authors ?? "").split("\n").filter(Boolean)).size,
    commitDates: (dates ?? "").split("\n").filter(Boolean),
  };
}

/** 느린 쪽. git status 가 작업 폴더 전체를 훑어 6초 넘게 걸릴 수 있다. */
export async function readGitStatus(folderPath: string): Promise<GitStatus> {
  const [status, count, tracking] = await Promise.all([
    runGit(folderPath, ["status", "--porcelain=v1", "-z", "--untracked-files=normal"]),
    runGit(folderPath, ["rev-list", "--count", "HEAD"]),
    runGit(folderPath, ["rev-list", "--left-right", "--count", "@{upstream}...HEAD"]),
  ]);

  const statusParts = (status ?? "").split("\0");
  const files: GitStatus["files"] = [];
  for (let index = 0; index < statusParts.length; index++) {
    const entry = statusParts[index];
    if (!entry) continue;
    const code = entry.slice(0, 2);
    const filePath = entry.slice(3);
    if (code.includes("R") || code.includes("C")) index++;
    files.push({ path: filePath, status: code.trim() || "?" });
  }

  const trackingCounts = tracking?.trim().split(/\s+/).map(Number) ?? [];
  return {
    files,
    totalCommits: Number(count ?? 0),
    ahead: trackingCounts.length === 2 ? trackingCounts[1] : null,
    behind: trackingCounts.length === 2 ? trackingCounts[0] : null,
  };
}

export async function readGitFileDiff(
  folderPath: string,
  filePath: string,
): Promise<string> {
  const info = await inspectGit(folderPath);
  if (!info.isRepo) throw new Error("Git이 연결되어 있지 않습니다.");
  if (!filePath || filePath.startsWith("-") || filePath.includes("\0"))
    throw new Error("유효하지 않은 파일 경로입니다.");
  const unstaged = await runGit(folderPath, [
    "diff",
    "--no-ext-diff",
    "--",
    filePath,
  ]);
  const staged = await runGit(folderPath, [
    "diff",
    "--cached",
    "--no-ext-diff",
    "--",
    filePath,
  ]);
  return (
    [unstaged, staged].filter(Boolean).join("\n") ||
    "표시할 Diff가 없습니다. 새 파일은 아직 추적되지 않았을 수 있습니다."
  );
}

export async function inspectGit(folderPath: string): Promise<GitInfo> {
  if (typeof folderPath !== "string" || !folderPath.trim()) {
    throw new Error("유효한 폴더 경로가 필요합니다.");
  }

  const folder = await stat(folderPath);

  if (!folder.isDirectory()) {
    throw new Error("폴더가 아닙니다.");
  }

  const root = await runGit(folderPath, ["rev-parse", "--show-toplevel"]);

  if (!root) {
    return {
      isRepo: false,
      root: null,
      branch: null,
      remoteUrl: null,
    };
  }

  const branch = await runGit(folderPath, ["branch", "--show-current"]);

  const remoteUrl = await runGit(folderPath, ["remote", "get-url", "origin"]);

  return {
    isRepo: true,
    root,
    branch: branch || null,
    remoteUrl,
  };
}
