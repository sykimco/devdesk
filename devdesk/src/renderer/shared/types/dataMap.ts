export type JsonType =
  "object" | "array" | "string" | "number" | "boolean" | "null";
export type DataFileStatus =
  | "analyzed"
  | "partial"
  | "excluded"
  | "too-large"
  | "invalid-json"
  | "read-error";

export const DATA_FILE_STATUS_LABEL: Record<DataFileStatus, string> = {
  analyzed: "분석 완료",
  partial: "일부 분석",
  excluded: "기본 제외",
  "too-large": "용량 초과",
  "invalid-json": "JSON 오류",
  "read-error": "읽기 실패",
};

export const REFERENCE_VALIDATION_LABEL = {
  complete: "전체 일치",
  partial: "일부 미발견",
  unresolved: "대상 미발견",
  ambiguous: "대상 ID 중복",
} as const;

export interface JsonField {
  path: string;
  types: JsonType[];
  presentCount: number;
}

export interface JsonFileStructure {
  id: string;
  name: string;
  status: DataFileStatus;
  category: "data" | "configuration" | "dependency";
  rootType: JsonType | null;
  itemCount: number | null;
  fields: JsonField[];
  preview: unknown | null;
  issue: string | null;
}

export interface JsonReferenceRule {
  id: string;
  sourceFileId: string;
  sourceField: string;
  targetFileId: string;
  targetField: string;
}

export interface JsonReference {
  sourceFileId: string;
  sourceField: string;
  targetFileId: string;
  targetField: string;
  matchedCount: number;
  unmatchedCount: number;
  evidence: "candidate" | "verified";
  validation: "complete" | "partial" | "unresolved" | "ambiguous";
  ruleId: string | null;
  typeMismatchCount: number;
}

export interface JsonRecord {
  id: string;
  fileId: string;
  label: string;
  identifier: string | null;
  data: unknown;
}

export interface JsonRecordLink {
  sourceRecordId: string;
  targetRecordId: string;
  sourceFileId: string;
  targetFileId: string;
  sourceField: string;
  targetField: string;
  value: string;
  ruleId: string;
}

export interface JsonReferenceIssue {
  sourceRecordId: string;
  sourceFileId: string;
  sourceField: string;
  value: string;
  reason: "missing" | "duplicate" | "type-mismatch";
}

export interface DataMapSnapshot {
  projectId: string;
  files: JsonFileStructure[];
  references: JsonReference[];
  rules: JsonReferenceRule[];
  records: JsonRecord[];
  recordLinks: JsonRecordLink[];
  referenceIssues: JsonReferenceIssue[];
  scannedFileCount: number;
  excludedFileCount: number;
  partial: boolean;
  issues: string[];
}
