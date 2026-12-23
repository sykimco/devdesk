import { useState } from "react";
import type { GitCommit } from "../../../shared/types/git";
import { ShowMoreButton } from "../../../shared/components/ShowMoreButton/ShowMoreButton";
import { relativeTime } from "../../../shared/utils/relativeTime";
import styles from "../GitPage.module.css";

const VISIBLE = 10;

type CommitHistoryProps = {
  commits: GitCommit[];
  /** 저장소 전체 커밋 수. commits 는 최근 몇 개만 담겨 온다. */
  totalCommits: number;
};

function CommitHistory({ commits, totalCommits }: CommitHistoryProps) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? commits : commits.slice(0, VISIBLE);
  const hiddenCount = commits.length - visible.length;
  // git log 가 최근 몇 개만 가져오므로 전체 수와 다를 수 있다.
  const truncated = totalCommits > commits.length;

  return (
    <section className={styles.block}>
      <div className={styles.blockHead}>
        <h2 className={styles.blockTitle}>Recent commits</h2>
        <span className={styles.blockMeta}>
          {truncated
            ? `최근 ${commits.length}개 / 전체 ${totalCommits}개`
            : `${commits.length}개`}
        </span>
      </div>

      {commits.length === 0 ? (
        <p className={styles.empty}>커밋 기록이 없습니다.</p>
      ) : (
        <>
          <ol className={styles.commitList}>
            {visible.map((commit, index) => (
              <li key={commit.hash} className={styles.commitItem}>
                <span className={index === 0 ? styles.hashHead : styles.hash}>
                  {commit.shortHash}
                </span>
                <span className={styles.commitMessage} title={commit.message}>
                  {commit.message}
                </span>
                {index === 0 && <span className={styles.headBadge}>HEAD</span>}
                <span className={styles.commitDate} title={commit.author}>
                  {relativeTime(commit.date)}
                </span>
              </li>
            ))}
          </ol>

          <ShowMoreButton
            expanded={expanded}
            hiddenCount={hiddenCount}
            prefix={truncated ? `최근 ${commits.length}개 중` : undefined}
            onToggle={() => setExpanded((value) => !value)}
          />
        </>
      )}
    </section>
  );
}

export default CommitHistory;
