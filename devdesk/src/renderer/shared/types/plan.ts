export type PlanStatus = 'planned' | 'in_progress' | 'completed';
export type PlanPriority = 'high' | 'medium' | 'low';

export interface PlanVersion {
  id: string;
  projectId: string;
  name: string;
  version: string;
  goal: string;
  targetDate: string | null;
  sortOrder: number;
}

export interface PlanItem {
  id: string;
  projectId: string;
  versionId: string;
  name: string;
  description: string;
  status: PlanStatus;
  priority: PlanPriority;
  targetDate: string | null;
  acceptanceCriteria: string;
  sortOrder: number;
}

export interface PlanSnapshot {
  versions: PlanVersion[];
  items: PlanItem[];
}

export interface CreatePlanVersionInput {
  projectId: string;
  name: string;
  version: string;
  goal: string;
  targetDate: string | null;
  sortOrder: number;
}

export interface UpdatePlanVersionInput extends CreatePlanVersionInput {
  id: string;
}

export interface CreatePlanItemInput {
  projectId: string;
  versionId: string;
  name: string;
  description: string;
  status: PlanStatus;
  priority: PlanPriority;
  targetDate: string | null;
  acceptanceCriteria: string;
  sortOrder: number;
}

export interface UpdatePlanItemInput extends CreatePlanItemInput {
  id: string;
}

export interface CreatePlanInput {
  projectId: string;
  milestones: {
    clientId: string;
    name: string;
    version: string;
    goal: string;
    targetDate: string | null;
    sortOrder: number;
  }[];
  items: {
    name: string;
    description: string;
    milestoneClientId: string;
    sortOrder: number;
  }[];
}