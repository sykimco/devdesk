import type { GitInfo } from "../../../shared/types/git";
import styles from "../GitPage.module.css";

type Props = { info: GitInfo | null; loading: boolean; error: string | null };

function getRemoteLink(remoteUrl: string | null) {
  if (!remoteUrl) return null;
  if (remoteUrl.startsWith("https://") || remoteUrl.startsWith("http://"))
    return remoteUrl.replace(/\.git$/, "");
  const match = /^git@github\.com:(.+?)(?:\.git)?$/.exec(remoteUrl);
  return match ? `https://github.com/${match[1].replace(/\.git$/, "")}` : null;
}

function GitOverview({ info, loading, error }: Props) {
  const branch = info?.branch || "브랜치 없음";
  const remoteLink = getRemoteLink(info?.remoteUrl ?? null);
  return (
    <div className={styles.topGrid}>
      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>
          <img src="/icons/git/branch.svg" alt="" /> 현재 브랜치
        </h2>
        <div className={styles.branchName}>
          {loading ? "확인 중..." : branch}
          <span className={styles.greenBadge}>
            {info?.isRepo ? "작업 중" : "저장소 없음"}
          </span>
        </div>
        <p className={styles.subtle}>
          {error ??
            (info?.isRepo
              ? "원격 브랜치와 커밋 차이는 아직 연결되지 않았습니다."
              : "Git 저장소 정보를 확인할 수 없습니다.")}
        </p>
        <div className={styles.branchFacts}>
          <span className={styles.positive}>▲ 2 ahead</span>
          <span>↓ 0 behind</span>
          <span>▣ 1 변경된 파일</span>
        </div>
        <button
          className={styles.primaryButton}
          disabled
          title="커밋 기능은 아직 연결되지 않았습니다."
        >
          ▷ 변경사항 커밋하기
        </button>
      </section>
      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>
          <img src="/icons/git/repo.svg" alt="" /> 원격 저장소
        </h2>
        <p className={styles.remoteName}>
          {info?.remoteUrl ?? "원격 저장소 없음"}
        </p>
        <div className={styles.remoteFacts}>
          <span>
            ♧ main <small>기본 브랜치</small>
          </span>
          <span>◷ 최근 동기화&nbsp; 2026-10-12 14:32</span>
        </div>
        {remoteLink ? (
          <a
            className={styles.outlineButton}
            href={remoteLink}
            target="_blank"
            rel="noreferrer"
          >
            원격 저장소 열기 ↗
          </a>
        ) : (
          <span className={styles.outlineButton}>원격 주소 없음</span>
        )}
      </section>
      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>
          <img src="/icons/git/stats.svg" alt="" /> 저장소 통계{" "}
          <span className={styles.mockLabel}>목업</span>
        </h2>
        <div className={styles.repoStats}>
          {[
            ["127", "전체 커밋"],
            ["4", "브랜치 수"],
            ["3", "기여자 수"],
            ["1.2 MB", "저장소 크기"],
          ].map(([value, label]) => (
            <div key={label}>
              <strong>{value}</strong>
              <small>{label}</small>
            </div>
          ))}
        </div>
        <div className={styles.heatmap}>
          {Array.from({ length: 7 * 22 }, (_, index) => (
            <span
              key={index}
              className={
                styles[`heat${(index * 7 + Math.floor(index / 6)) % 5}`]
              }
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default GitOverview;
