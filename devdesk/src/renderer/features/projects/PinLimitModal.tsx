import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../app/store";
import { Modal } from "../../shared/components/Modal/Modal";
import modalStyles from "../../shared/components/Modal/Modal.module.css";
import { Spinner } from "../../shared/components/Spinner/Spinner";
import { getLocalDateKey } from "../time-tracker/timeTracker";
import { lastWorkLabel } from "./lastWorkLabel";
import { swapProjectPinned } from "./projectSlice";
import styles from "./PinLimitModal.module.css";

type Props = {
  /** 고정하려던 프로젝트. 없으면 닫혀 있다 */
  project: { id: string; name: string } | null;
  onClose: () => void;
};

/** 고정이 3개 찼을 때 하나를 골라 풀고 이 프로젝트를 바로 고정한다. */
export function PinLimitModal({ project, onClose }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const pinned = useSelector((state: RootState) =>
    state.projects.items
      .filter((item) => item.pinnedAt)
      .sort((a, b) => (a.pinnedAt ?? "").localeCompare(b.pinnedAt ?? "")),
  );
  const [picked, setPicked] = useState<string | null>(null);
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const pinnedKey = pinned.map((item) => item.id).join(",");

  useEffect(() => {
    if (!project) return;
    setPicked(null);
    setError("");
    let active = true;
    const today = getLocalDateKey(Date.now());
    // 어느 걸 풀지 고르는 기준으로 마지막 작업일을 보여준다. 못 읽으면 비워 둔다.
    void Promise.all(
      pinnedKey.split(",").filter(Boolean).map(async (id) => {
        try {
          return [id, lastWorkLabel(await window.devdesk.timeTracker.list(id), today)] as const;
        } catch {
          return [id, ""] as const;
        }
      }),
    ).then((entries) => {
      if (active) setLabels(Object.fromEntries(entries));
    });
    return () => {
      active = false;
    };
  }, [project, pinnedKey]);

  const pickedName = pinned.find((item) => item.id === picked)?.name;

  const swap = async () => {
    if (!project || !picked) return;
    setSaving(true);
    setError("");
    try {
      await dispatch(swapProjectPinned({ unpinProjectId: picked, pinProjectId: project.id })).unwrap();
      onClose();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "";
      setError(
        // IPC 를 건너온 오류는 "Error invoking remote method ..." 가 앞에 붙는다. 이유만 남긴다.
        message.replace(/^Error invoking remote method '[^']+': (Error: )?/, "") ||
          "고정을 바꾸지 못했어요.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={project !== null}
      title={`고정은 ${pinned.length}개까지예요`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className={modalStyles.button} onClick={onClose}>
            닫기
          </button>
          <button
            type="button"
            className={modalStyles.primary}
            disabled={!picked || saving}
            onClick={() => void swap()}
          >
            {saving && <Spinner size="sm" />}
            {saving ? "저장 중" : pickedName ? `${pickedName} 풀고 고정` : "바꿔서 고정"}
          </button>
        </>
      }
    >
      <p>
        <b className={styles.name}>{project?.name}</b> 을(를) 고정하려면 하나를 풀어 주세요.
        고정한 프로젝트만 대시보드에 나와요.
      </p>
      <p className={styles.groupTitle}>지금 고정한 프로젝트</p>
      <div role="radiogroup" aria-label="풀 프로젝트" className={styles.list}>
        {pinned.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={picked === item.id}
            className={picked === item.id ? styles.rowPicked : styles.row}
            onClick={() => setPicked(item.id)}
          >
            <span className={styles.radio} aria-hidden="true" />
            <span className={styles.rowName}>{item.name}</span>
            <span className={styles.rowMeta}>{labels[item.id] ?? ""}</span>
          </button>
        ))}
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </Modal>
  );
}

export default PinLimitModal;
