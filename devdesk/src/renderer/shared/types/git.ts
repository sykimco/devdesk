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

export interface GitOverview {
  info: GitInfo;
  commits: GitCommit[];
  branchCount: number;
  contributorCount: number;
  commitDates: string[];
}

export interface GitStatus {
  files: GitChangedFile[];
  totalCommits: number;
  ahead: number | null;
  behind: number | null;
}
