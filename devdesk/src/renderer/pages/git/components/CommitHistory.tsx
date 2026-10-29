import { useState } from "react";
import { mockCommits } from "../mockGitData";
import styles from "../GitPage.module.css";

type Props = { branch: string | null };

function CommitHistory({ branch }: Props) {
  const [query, setQuery] = useState("");
  const visibleCommits = mockCommits.filter((commit) =>
    commit.message.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>
          <img src="/icons/git/commit.svg" alt="" /> 커밋 기록
        </h2>
        <span className={styles.branchFilter}>
          ♧ {branch || "전체 브랜치"}⌄
        </span>
      </header>
      <input
        className={styles.searchInput}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="⌕  커밋 메시지 검색..."
        aria-label="커밋 메시지 검색"
      />
      <ol className={styles.commitList}>
        {visibleCommits.map((commit) => (
          <li className={styles.commitItem} key={commit.id}>
            <span className={styles.commitDot} />
            <div>
              <strong>{commit.message}</strong>
              <small>
                {commit.id}　│　{commit.author} · {commit.age}
              </small>
            </div>
            {commit.head && <span className={styles.headBadge}>HEAD</span>}
          </li>
        ))}
        {visibleCommits.length === 0 && (
          <li className={styles.empty}>검색 결과가 없습니다.</li>
        )}
      </ol>
    </section>
  );
}

export default CommitHistory;
