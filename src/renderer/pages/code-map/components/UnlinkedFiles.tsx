import type { UnlinkedFile } from "../buildFolderLevel";
import styles from "../CodeMapPage.module.css";

type Props = {
  files: UnlinkedFile[];
  onOpenFile: (id: string) => void;
};

/** 이 폴더 안에서 이어진 선이 없는 파일을 까닭별로 묶어 이름만 보여준다. */
export function UnlinkedFiles({ files, onOpenFile }: Props) {
  if (files.length === 0) return null;
  const byReason = new Map<string, UnlinkedFile[]>();
  for (const file of files)
    byReason.set(file.reason, [...(byReason.get(file.reason) ?? []), file]);

  return (
    <div className={styles.issueFiles}>
      <p className={styles.folderHead}>
        이 폴더 안에서 이어지지 않은 파일 <span>{files.length}개</span>
      </p>
      {[...byReason].map(([reason, items]) => (
        <div key={reason} className={styles.unlinkedRow}>
          <span className={styles.unlinkedReason}>{reason}</span>
          <div className={styles.unlinkedNames}>
            {items.map((file) => (
              <button
                key={file.id}
                type="button"
                className={styles.navLink}
                onClick={() => onOpenFile(file.id)}
                title={file.id}
              >
                {file.name}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
