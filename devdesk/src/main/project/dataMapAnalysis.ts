import type {
  DataMapSnapshot,
  JsonField,
  JsonFileStructure,
  JsonReference,
  JsonReferenceRule,
  JsonRecord,
  JsonRecordLink,
  JsonReferenceIssue,
  JsonType,
} from "../../renderer/shared/types/dataMap";

export type JsonDocument = Omit<
  JsonFileStructure,
  "rootType" | "itemCount" | "fields" | "preview"
> & { value?: unknown };

const MAX_VISITS = 5000;
const MAX_DEPTH = 12;
const MAX_RECORDS_PER_FILE = 50;
const MAX_RECORD_LINKS = 2000;

function jsonType(value: unknown): JsonType {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value as JsonType;
}

function previewValue(value: unknown, depth = 0): unknown {
  if (depth >= 4) return "…";
  if (Array.isArray(value))
    return value.slice(0, 3).map((item) => previewValue(item, depth + 1));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .slice(0, 12)
        .map(([key, item]) => [key, previewValue(item, depth + 1)]),
    );
  }
  return typeof value === "string" && value.length > 200
    ? `${value.slice(0, 200)}…`
    : value;
}

export function analyzeJsonStructure(document: JsonDocument) {
  if (document.status !== "analyzed") {
    const file = { ...document };
    delete file.value;
    return {
      file: {
        ...file,
        rootType: null,
        itemCount: null,
        fields: [],
        preview: null,
      } as JsonFileStructure,
      values: new Map<string, Map<string, number>>(),
    };
  }
  const fields = new Map<string, { types: Set<JsonType>; count: number }>();
  const values = new Map<string, Map<string, number>>();
  let visits = 0;
  let truncated = false;
  const walk = (value: unknown, fieldPath: string, depth: number) => {
    if (++visits > MAX_VISITS || depth > MAX_DEPTH) {
      truncated = true;
      return;
    }
    const entry = fields.get(fieldPath) ?? {
      types: new Set<JsonType>(),
      count: 0,
    };
    entry.types.add(jsonType(value));
    entry.count++;
    fields.set(fieldPath, entry);
    if (Array.isArray(value)) {
      for (const item of value) walk(item, `${fieldPath}[*]`, depth + 1);
    } else if (value && typeof value === "object") {
      for (const [key, item] of Object.entries(value))
        walk(item, `${fieldPath}.${key}`, depth + 1);
    } else if (
      value !== null &&
      (typeof value === "string" || typeof value === "number")
    ) {
      const observed = values.get(fieldPath) ?? new Map<string, number>();
      const key = `${typeof value}:${value}`;
      observed.set(key, (observed.get(key) ?? 0) + 1);
      values.set(fieldPath, observed);
    }
  };
  walk(document.value, "$", 0);
  const { value, ...base } = document;
  return {
    file: {
      ...base,
      status: truncated ? "partial" : "analyzed",
      issue: truncated
        ? "구조가 커서 일부 필드만 분석했습니다."
        : document.issue,
      rootType: jsonType(value),
      itemCount: Array.isArray(value) ? value.length : null,
      fields: [...fields].map(([path, entry]): JsonField => ({
        path,
        types: [...entry.types],
        presentCount: entry.count,
      })),
      preview: previewValue(value),
    } as JsonFileStructure,
    values,
  };
}

function normalizedName(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/s$/, "");
}

export function analyzeJsonReferences(
  structures: ReturnType<typeof analyzeJsonStructure>[],
  rules: JsonReferenceRule[],
): JsonReference[] {
  const byId = new Map(structures.map((item) => [item.file.id, item]));
  const results: JsonReference[] = [];
  const add = (
    sourceFileId: string,
    sourceField: string,
    targetFileId: string,
    targetField: string,
    evidence: JsonReference["evidence"],
    ruleId: string | null,
  ) => {
    const sourceValues = byId.get(sourceFileId)?.values.get(sourceField);
    const targetValues = byId.get(targetFileId)?.values.get(targetField);
    if (!sourceValues?.size) return;
    const matchedCount = [...sourceValues].reduce(
      (count, [value, occurrences]) =>
        count + (targetValues?.has(value) ? occurrences : 0),
      0,
    );
    const unmatchedCount = [...sourceValues].reduce(
      (count, [value, occurrences]) =>
        count + (targetValues?.has(value) ? 0 : occurrences),
      0,
    );
    if (evidence === "candidate" && matchedCount === 0) return;
    const ambiguous =
      targetValues && [...targetValues.values()].some((count) => count > 1);
    const targetTypes = new Set(
      [...(targetValues?.keys() ?? [])].map((value) => value.split(":", 1)[0]),
    );
    const typeMismatchCount = [...sourceValues].reduce(
      (count, [value, occurrences]) =>
        count + (targetTypes.has(value.split(":", 1)[0]) ? 0 : occurrences),
      0,
    );
    results.push({
      sourceFileId,
      sourceField,
      targetFileId,
      targetField,
      matchedCount,
      unmatchedCount,
      evidence:
        evidence === "verified" && matchedCount > 0 && !ambiguous
          ? "verified"
          : "candidate",
      validation: ambiguous
        ? "ambiguous"
        : matchedCount === 0
          ? "unresolved"
          : unmatchedCount
            ? "partial"
            : "complete",
      ruleId,
      typeMismatchCount,
    });
  };

  for (const rule of rules) {
    add(
      rule.sourceFileId,
      rule.sourceField,
      rule.targetFileId,
      rule.targetField,
      "verified",
      rule.id,
    );
  }
  for (const source of structures) {
    if (
      source.file.category !== "data" ||
      !["analyzed", "partial"].includes(source.file.status)
    )
      continue;
    for (const [fieldPath] of source.values) {
      const match = fieldPath.match(/\.([A-Za-z][A-Za-z0-9]*Ids?)(?:\[\*\])?$/);
      if (!match || /^id$/i.test(match[1])) continue;
      const stem = normalizedName(match[1].replace(/Ids?$/i, ""));
      const targets = structures.filter(
        (target) =>
          target.file.id !== source.file.id &&
          target.file.category === "data" &&
          normalizedName(target.file.name.replace(/\.json$/i, "")) === stem,
      );
      for (const target of targets) {
        const key = target.values.has("$[*].id") ? "$[*].id" : "$.id";
        if (!target.values.has(key)) continue;
        if (
          rules.some(
            (rule) =>
              rule.sourceFileId === source.file.id &&
              rule.sourceField === fieldPath &&
              rule.targetFileId === target.file.id &&
              rule.targetField === key,
          )
        )
          continue;
        add(source.file.id, fieldPath, target.file.id, key, "candidate", null);
      }
    }
  }
  return results;
}

function rootRecords(document: JsonDocument): unknown[] {
  if (document.status !== "analyzed") return [];
  return Array.isArray(document.value) ? document.value : [document.value];
}

function fieldValues(record: unknown, path: string): unknown[] {
  const relative = path.replace(/^\$\[\*\]/, "").replace(/^\$/, "");
  const segments = relative.match(/\.[^.[\]]+|\[\*\]/g) ?? [];
  let current = [record];
  for (const segment of segments) {
    current = current.flatMap((value) =>
      segment === "[*]"
        ? Array.isArray(value)
          ? value
          : []
        : value && typeof value === "object" && !Array.isArray(value)
          ? [(value as Record<string, unknown>)[segment.slice(1)]]
          : [],
    );
  }
  return current.filter((value) => value !== undefined);
}

function scalarKey(value: unknown): string | null {
  return typeof value === "string" || typeof value === "number"
    ? `${typeof value}:${value}`
    : null;
}

function buildRecordData(
  documents: JsonDocument[],
  references: JsonReference[],
) {
  const byId = new Map(documents.map((document) => [document.id, document]));
  const records: JsonRecord[] = [];
  for (const document of documents) {
    rootRecords(document)
      .slice(0, MAX_RECORDS_PER_FILE)
      .forEach((value, index) => {
        const object =
          value && typeof value === "object" && !Array.isArray(value)
            ? (value as Record<string, unknown>)
            : null;
        const identifier = scalarKey(object?.id);
        records.push({
          id: `${document.id}#${index}`,
          fileId: document.id,
          label: String(
            object?.name ?? object?.title ?? object?.id ?? `항목 ${index + 1}`,
          ),
          identifier,
          data: previewValue(value),
        });
      });
  }
  const recordLinks: JsonRecordLink[] = [];
  const referenceIssues: JsonReferenceIssue[] = [];
  for (const reference of references) {
    if (!reference.ruleId) continue;
    const ruleId = reference.ruleId;
    const source = byId.get(reference.sourceFileId);
    const target = byId.get(reference.targetFileId);
    if (!source || !target) continue;
    const targetIndex = new Map<string, number[]>();
    rootRecords(target)
      .slice(0, MAX_RECORDS_PER_FILE)
      .forEach((value, index) => {
        for (const item of fieldValues(value, reference.targetField)) {
          const key = scalarKey(item);
          if (key)
            targetIndex.set(key, [...(targetIndex.get(key) ?? []), index]);
        }
      });
    const targetTypes = new Set(
      [...targetIndex.keys()].map((key) => key.split(":", 1)[0]),
    );
    rootRecords(source)
      .slice(0, MAX_RECORDS_PER_FILE)
      .forEach((value, index) => {
        for (const item of fieldValues(value, reference.sourceField)) {
          const key = scalarKey(item);
          if (!key) continue;
          if (recordLinks.length + referenceIssues.length >= MAX_RECORD_LINKS)
            continue;
          const targets = targetIndex.get(key);
          if (targets?.length !== 1 || reference.evidence !== "verified") {
            referenceIssues.push({
              sourceRecordId: `${source.id}#${index}`,
              sourceFileId: source.id,
              sourceField: reference.sourceField,
              value: String(item),
              reason:
                targets && targets.length > 1
                  ? "duplicate"
                  : !targetTypes.has(key.split(":", 1)[0])
                    ? "type-mismatch"
                    : "missing",
            });
            continue;
          }
          recordLinks.push({
            sourceRecordId: `${source.id}#${index}`,
            targetRecordId: `${target.id}#${targets[0]}`,
            sourceFileId: source.id,
            targetFileId: target.id,
            sourceField: reference.sourceField,
            targetField: reference.targetField,
            value: String(item),
            ruleId,
          });
          if (recordLinks.length >= MAX_RECORD_LINKS) return;
        }
      });
    if (recordLinks.length >= MAX_RECORD_LINKS) break;
  }
  return { records, recordLinks, referenceIssues };
}

export function buildDataMapSnapshot(
  projectId: string,
  documents: JsonDocument[],
  rules: JsonReferenceRule[] = [],
): DataMapSnapshot {
  const structures = documents.map(analyzeJsonStructure);
  const files = structures.map((item) => item.file);
  const references = analyzeJsonReferences(structures, rules);
  const { records, recordLinks, referenceIssues } = buildRecordData(
    documents,
    references,
  );
  return {
    projectId,
    files,
    references,
    rules,
    records,
    recordLinks,
    referenceIssues,
    scannedFileCount: files.filter(
      (file) => file.status === "analyzed" || file.status === "partial",
    ).length,
    excludedFileCount: files.filter((file) => file.status === "excluded")
      .length,
    partial: files.some(
      (file) => !["analyzed", "excluded"].includes(file.status),
    ),
    issues: [],
  };
}
