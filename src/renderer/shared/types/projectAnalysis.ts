export interface ProjectAnalysis {
  techStack: string[];

  keyFiles: {
    path: string;
    description: string;
  }[];

  stats: {
    sourceFiles: number;
    jsonFiles: number;
    totalFiles: number;
  };

  buildTools: string[];
  partial: boolean;
}