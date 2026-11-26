import { useState } from "react";
import type {
  JsonFileStructure,
  JsonReference,
  JsonReferenceRule,
} from "../../../shared/types/dataMap";
import styles from "../DataMapPage.module.css";

type Props = {
  files: JsonFileStructure[];
  references: JsonReference[];
  rules: JsonReferenceRule[];
  onSave: (rule: JsonReferenceRule) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onClose: () => void;
};

const emptyRule = (): JsonReferenceRule => ({
  id: "",
  sourceFileId: "",
  sourceField: "",
  targetFileId: "",
  targetField: "",
});

function ReferenceRuleDialog({
  files,
  references,
  rules,
  onSave,
  onDelete,
  onClose,
}: Props) {
  const [draft, setDraft] = useState<JsonReferenceRule>(emptyRule);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const candidates = references.filter(
    (reference) => reference.evidence === "candidate" && !reference.ruleId,
  );
  const sourceFile = files.find((file) => file.id === draft.sourceFileId);
  const targetFile = files.find((file) => file.id === draft.targetFileId);

  const save = async (rule: JsonReferenceRule) => {
    setBusy(true);
    setError("");
    try {
      await onSave({ ...rule, id: rule.id || crypto.randomUUID() });
      setDraft(emptyRule());
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "규칙을 저장하지 못했습니다.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={styles.ruleBackdrop}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={styles.ruleDialog}
        role="dialog"
        aria-modal="true"
        aria-label="참조 규칙 설정"
      >
        <header className={styles.ruleHeader}>
          <h3>참조 규칙 설정</h3>
          <button type="button" onClick={onClose} aria-label="닫기">
            ×
          </button>
        </header>
        <p>
          파일 패턴은 한 폴더 구간에 <code>*</code>를 사용할 수 있습니다. 필드
          경로는 분석된 경로를 선택하세요.
        </p>
        <div className={styles.ruleForm}>
          <label>
            출발 파일 또는 패턴
            <input
              value={draft.sourceFileId}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  sourceFileId: event.target.value,
                  sourceField: "",
                })
              }
              placeholder="regions/*/monsters.json"
              list="data-map-file-list"
            />
          </label>
          <datalist id="data-map-file-list">
            {files.map((file) => (
              <option key={file.id} value={file.id} />
            ))}
          </datalist>
          <label>
            출발 필드
            <select
              value={draft.sourceField}
              onChange={(event) =>
                setDraft({ ...draft, sourceField: event.target.value })
              }
            >
              <option value="">필드 선택</option>
              {(
                sourceFile?.fields ??
                files
                  .filter(
                    (file) =>
                      draft.sourceFileId.includes("*") &&
                      new RegExp(
                        `^${draft.sourceFileId
                          .split("*")
                          .map((part) =>
                            part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                          )
                          .join("[^/]*")}$`,
                      ).test(file.id),
                  )
                  .flatMap((file) => file.fields) ??
                []
              )
                .filter(
                  (field, index, all) =>
                    all.findIndex((item) => item.path === field.path) === index,
                )
                .map((field) => (
                  <option key={field.path} value={field.path}>
                    {field.path}
                  </option>
                ))}
            </select>
          </label>
          <label>
            대상 파일
            <select
              value={draft.targetFileId}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  targetFileId: event.target.value,
                  targetField: "",
                })
              }
            >
              <option value="">파일 선택</option>
              {files
                .filter(
                  (file) =>
                    file.status === "analyzed" || file.status === "partial",
                )
                .map((file) => (
                  <option key={file.id} value={file.id}>
                    {file.id}
                  </option>
                ))}
            </select>
          </label>
          <label>
            대상 식별자 필드
            <select
              value={draft.targetField}
              onChange={(event) =>
                setDraft({ ...draft, targetField: event.target.value })
              }
            >
              <option value="">필드 선택</option>
              {targetFile?.fields
                .filter((field) =>
                  field.types.some(
                    (type) => type === "number" || type === "string",
                  ),
                )
                .map((field) => (
                  <option key={field.path} value={field.path}>
                    {field.path}
                  </option>
                ))}
            </select>
          </label>
        </div>
        <button
          type="button"
          className={styles.ruleSave}
          disabled={
            busy ||
            !draft.sourceFileId ||
            !draft.sourceField ||
            !draft.targetFileId ||
            !draft.targetField
          }
          onClick={() => void save(draft)}
        >
          {draft.id ? "규칙 수정" : "규칙 저장"}
        </button>
        {error && (
          <p role="alert" className={styles.ruleError}>
            {error}
          </p>
        )}
        <h4>저장된 규칙 ({rules.length})</h4>
        <div className={styles.ruleList}>
          {rules.map((rule) => (
            <div key={rule.id}>
              <span>
                {rule.sourceFileId} · {rule.sourceField} → {rule.targetFileId} ·{" "}
                {rule.targetField}
              </span>
              <button type="button" onClick={() => setDraft(rule)}>
                수정
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (window.confirm("이 참조 규칙을 삭제할까요?"))
                    void onDelete(rule.id).catch((reason) =>
                      setError(
                        reason instanceof Error ? reason.message : "삭제 실패",
                      ),
                    );
                }}
              >
                삭제
              </button>
            </div>
          ))}
        </div>
        <h4>자동 발견된 후보 ({candidates.length})</h4>
        <div className={styles.ruleList}>
          {candidates.map((candidate) => (
            <div
              key={`${candidate.sourceFileId}:${candidate.sourceField}:${candidate.targetFileId}`}
            >
              <span>
                {candidate.sourceFileId} · {candidate.sourceField} →{" "}
                {candidate.targetFileId} · {candidate.targetField} (
                {candidate.matchedCount}개 일치)
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void save({
                    id: "",
                    sourceFileId: candidate.sourceFileId,
                    sourceField: candidate.sourceField,
                    targetFileId: candidate.targetFileId,
                    targetField: candidate.targetField,
                  })
                }
              >
                승인
              </button>
            </div>
          ))}
          {candidates.length === 0 && <p>발견된 후보가 없습니다.</p>}
        </div>
      </section>
    </div>
  );
}

export default ReferenceRuleDialog;
