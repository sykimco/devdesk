import { useEffect, useState } from "react";
import type { GitChangedFile } from "../../../shared/types/git";
import styles from "../GitPage.module.css";

function ChangedFiles({
  projectPath,
  files,
}: {
  projectPath: string;
  files: GitChangedFile[];
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [diff, setDiff] = useState("");
  const [error, setError] = useState("");
  const selectedPath = files.some((file) => file.path === selected)
    ? selected
    : files[0]?.path;

  useEffect(() => {
    if (!selectedPath) {
      setDiff("");
      return;
    }
    let active = true;
    setDiff("Diff를 불러오는 중입니다.");
    setError("");
    window.devdesk.git.fileDiff(projectPath, selectedPath).then(
      (result) => {
        if (active) setDiff(result);
      },
      (reason: unknown) => {
        if (active)
          setError(
            reason instanceof Error
              ? reason.message
              : "Diff를 불러오지 못했습니다.",
          );
      },
    );
    return () => {
      active = false;
    };
  }, [projectPath, selectedPath]);

  return (
    <section className={styles.panel}>
      <div className={styles.changeTabs}>
        <button className={styles.activeTab}>
          변경된 파일 ({files.length})
        </button>
      </div>
      {files.length === 0 ? (
        <p className={styles.empty}>변경된 파일이 없습니다.</p>
      ) : (
        <div className={styles.fileLayout}>
          <div className={styles.fileList}>
            {files.map((file) => (
              <button
                key={file.path}
                onClick={() => setSelected(file.path)}
                className={
                  file.path === selectedPath ? styles.selectedFile : undefined
                }
              >
                <span className={styles.fileIcon}>▤</span>
                <span title={file.path}>{file.path}</span>
                <b
                  className={
                    file.status.includes("A") || file.status === "??"
                      ? styles.addedLabel
                      : styles.modifiedLabel
                  }
                >
                  {file.status}
                </b>
              </button>
            ))}
          </div>
          <div className={styles.diffPanel}>
            <div className={styles.diffHeader}>
              <strong>{selectedPath}</strong>
            </div>
            {error ? (
              <p className={styles.empty} role="alert">
                {error}
              </p>
            ) : (
              <pre className={styles.rawDiff}>{diff}</pre>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default ChangedFiles;
