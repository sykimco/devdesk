export interface GitInfo {
  isRepo: boolean;
  root: string | null;
  branch: string | null;
  remoteUrl: string | null;
}

export interface GitCommit {
  hash: string;
  shortHash: string;
  message: string;
  author: string;
  date: string;
}

export interface GitChangedFile {
  path: string;
  status: string;
}

export interface GitDashboard {
  info: GitInfo;
  commits: GitCommit[];
  files: GitChangedFile[];
  totalCommits: number;
  branchCount: number;
  contributorCount: number;
  ahead: number | null;
  behind: number | null;
  commitDates: string[];
}
