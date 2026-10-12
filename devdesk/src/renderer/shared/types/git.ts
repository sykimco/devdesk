export interface GitInfo {
    isRepo: boolean;
    root: string|null;
    branch: string|null;
    remoteUrl: string|null;
}