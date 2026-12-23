import { useEffect, useState } from "react";
import { ShowMoreButton } from "../../../shared/components/ShowMoreButton/ShowMoreButton";
import type { GitChangedFile } from "../../../shared/types/git";
import styles from "../GitPage.module.css";
import { InlineLoading } from "../../../shared/components/Spinner/Spinner";

const VISIBLE = 10;

/** Git porcelain 상태 코드에서 한 글자 표식을 만든다. */
function changeMark(status: string): { mark: string; tone: string } {
  const code = status.trim();
  if (code.startsWith("?")) return { mark: "?", tone: styles.toneMuted };
  if (code.includes("A")) return { mark: "A", tone: styles.toneAdded };
  if (code.includes("D")) return { mark: "D", tone: styles.toneDeleted };
  if (code.includes("R")) return { mark: "R", tone: styles.toneRenamed };
  return { mark: "M", tone: styles.toneModified };
}

/** diff 한 줄의 종류를 가른다. 머리말과 추가, 삭제를 색으로 구분한다. */
function diffLineClass(line: string): string {
  if (line.startsWith("@@")) return styles.diffHunk;
  if (line.startsWith("+++") || line.startsWith("---")) return styles.diffMeta;
  if (line.startsWith("+")) return styles.diffAdded;
  if (line.startsWith("-")) return styles.diffDeleted;
  return styles.diffContext;
}

function ChangedFiles({
  projectPath,
  files,
}: {
  projectPath: string;
  /** git status 가 느려서 늦게 온다. 아직 오지 않았으면 null */
  files: GitChangedFile[] | null;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [diff, setDiff] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedPath = files?.some((file) => file.path === selected)
    ? selected
    : files?.[0]?.path;

  useEffect(() => {
    if (!selectedPath) {
      setDiff("");
      return;
    }
    let active = true;
    setLoading(true);
    setError("");
    window.devdesk.git.fileDiff(projectPath, selectedPath).then(
      (result) => {
        if (!active) return;
        setDiff(result);
        setLoading(false);
      },
      (reason: unknown) => {
        if (!active) return;
        setError(
          reason instanceof Error
            ? reason.message
            : "Diff를 불러오지 못했습니다.",
        );
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, [projectPath, selectedPath]);

  // 아직 오지 않음과 변경이 없음을 구분한다.
  if (files === null) {
    return (
      <div className={styles.splitGrid}>
        <div>
          <div className={styles.blockHead}>
            <h2 className={styles.blockTitle}>Changes</h2>
          </div>
          <div className={styles.empty}>
            <InlineLoading message="변경 파일을 확인하는 중이에요" />
          </div>
        </div>
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className={styles.splitGrid}>
        <div>
          <div className={styles.blockHead}>
            <h2 className={styles.blockTitle}>Changes</h2>
          </div>
          <p className={styles.empty}>커밋하지 않은 변경이 없습니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.splitGrid}>
      <div>
        <div className={styles.blockHead}>
          <h2 className={styles.blockTitle}>Changes</h2>
          <span className={styles.blockMeta}>{files.length} files</span>
        </div>
        <div className={styles.fileList}>
          {(expanded ? files : files.slice(0, VISIBLE)).map((file) => {
            const { mark, tone } = changeMark(file.status);
            return (
              <button
                key={file.path}
                type="button"
                className={
                  file.path === selectedPath
                    ? styles.fileItemActive
                    : styles.fileItem
                }
                aria-pressed={file.path === selectedPath}
                onClick={() => setSelected(file.path)}
              >
                <span className={`${styles.fileMark} ${tone}`}>{mark}</span>
                <span className={styles.filePath} title={file.path}>
                  {file.path}
                </span>
              </button>
            );
          })}
        </div>
        <ShowMoreButton
          expanded={expanded}
          hiddenCount={files.length - VISIBLE}
          onToggle={() => setExpanded((value) => !value)}
        />
      </div>

      <div>
        <div className={styles.blockHead}>
          <h2 className={styles.blockTitle}>Diff</h2>
          <span className={styles.blockMeta} title={selectedPath ?? ""}>
            {selectedPath?.split("/").pop()}
          </span>
        </div>
        {error ? (
          <p className={styles.empty} role="alert">
            {error}
          </p>
        ) : loading ? (
          <div className={styles.empty}>
            <InlineLoading message="변경 내용을 불러오는 중이에요" />
          </div>
        ) : (
          <div className={styles.diffBox}>
            {diff.split("\n").map((line, index) => (
              <div key={index} className={diffLineClass(line)}>
                {line || "\u00a0"}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ChangedFiles;
