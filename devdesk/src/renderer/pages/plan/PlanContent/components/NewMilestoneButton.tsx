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

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!version.trim() || !name.trim()) return;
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
        onClick={() => setOpen(false)}
      >
        취소
      </button>
    </form>
  );
}

export default NewMilestoneButton;
