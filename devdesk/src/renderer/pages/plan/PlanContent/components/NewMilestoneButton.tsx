import { useState } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../../app/store";
import { createPlanVersion } from "../../../../features/plans/planSlice";
import { Icon } from "../../../../shared/components/ui";
import styles from "./MilestoneGroup.module.css";

type NewMilestoneButtonProps = {
  projectId: string;
  nextSortOrder: number;
};

function NewMilestoneButton({
  projectId,
  nextSortOrder,
}: NewMilestoneButtonProps) {
  const dispatch = useDispatch<AppDispatch>();
  const [open, setOpen] = useState(false);
  const [version, setVersion] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!version.trim() || !name.trim()) {
      setError("버전과 이름을 모두 입력하세요.");
      return;
    }
    setError("");
    try {
      await dispatch(
        createPlanVersion({
          projectId,
          version: version.trim(),
          name: name.trim(),
          goal: "",
          targetDate: null,
          sortOrder: nextSortOrder,
        }),
      ).unwrap();
      setVersion("");
      setName("");
      setOpen(false);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "";
      // IPC 를 건너온 오류는 "Error invoking remote method ..." 가 앞에 붙는다.
      setError(
        message.replace(/^Error invoking remote method '[^']+': (Error: )?/, "") ||
          "마일스톤을 추가하지 못했어요.",
      );
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        className={styles.outlineButton}
        onClick={() => setOpen(true)}
      >
        <Icon name="plus" size={11} /> 마일스톤 추가
      </button>
    );
  }

  return (
    <form className={styles.addForm} onSubmit={(e) => void submit(e)}>
      {error && (
        <p className={styles.addError} role="alert">
          {error}
        </p>
      )}
      <input
        autoFocus
        className={styles.versionInput}
        aria-label="버전"
        placeholder="v0.1"
        maxLength={40}
        value={version}
        onChange={(event) => setVersion(event.target.value)}
      />
      <input
        className={styles.nameInput}
        aria-label="마일스톤 이름"
        placeholder="이름"
        maxLength={200}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <button type="submit" className={styles.saveButton}>
        추가
      </button>
      <button
        type="button"
        className={styles.cancelButton}
        onClick={() => {
          setError("");
          setOpen(false);
        }}
      >
        취소
      </button>
    </form>
  );
}

export default NewMilestoneButton;
