import { useState } from "react";
import type { GitCommit } from "../../../shared/types/git";
import styles from "../GitPage.module.css";

function CommitHistory({
  branch,
  commits,
}: {
  branch: string | null;
  commits: GitCommit[];
}) {
  const [query, setQuery] = useState("");
  const visible = commits.filter((commit) =>
    `${commit.message} ${commit.author} ${commit.shortHash}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>
          <img src="/icons/git/commit.svg" alt="" />
          커밋 기록
        </h2>
        <span className={styles.branchFilter}>♧ {branch ?? "HEAD"}</span>
      </header>
      <input
        className={styles.searchInput}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="커밋 메시지 검색..."
        aria-label="커밋 검색"
      />
      <ol className={styles.commitList}>
        {visible.map((commit, index) => (
          <li className={styles.commitItem} key={commit.hash}>
            <span className={styles.commitDot} />
            <div>
              <strong title={commit.message}>{commit.message}</strong>
              <small>
                {commit.shortHash} · {commit.author} ·{" "}
                {new Date(commit.date).toLocaleString("ko-KR")}
              </small>
            </div>
            {index === 0 && !query && (
              <span className={styles.headBadge}>HEAD</span>
            )}
          </li>
        ))}
        {visible.length === 0 && (
          <li className={styles.empty}>
            {commits.length ? "검색 결과가 없습니다." : "커밋 기록이 없습니다."}
          </li>
        )}
      </ol>
    </section>
  );
}

export default CommitHistory;
