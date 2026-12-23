import type { GitOverview, GitStatus } from "../../../shared/types/git";
import { Icon } from "../../../shared/components/ui";
import styles from "../GitPage.module.css";

/** SSH 주소도 브라우저로 열 수 있는 https 주소로 바꾼다. */
function remoteLink(remoteUrl: string | null): string | null {
  if (!remoteUrl) return null;
  if (/^https?:\/\//.test(remoteUrl)) return remoteUrl.replace(/\.git$/, "");
  const ssh = /^git@([^:]+):(.+)$/.exec(remoteUrl);
  return ssh ? `https://${ssh[1]}/${ssh[2].replace(/\.git$/, "")}` : null;
}

/** 주소에서 소유자/저장소만 남긴다. 전체 주소는 길어서 줄을 먹는다. */
function remoteLabel(remoteUrl: string | null): string | null {
  const link = remoteLink(remoteUrl);
  if (!link) return null;
  return link.replace(/^https?:\/\//, "");
}

function GitSummary({
  overview,
  status,
}: {
  overview: GitOverview;
  /** git status 는 느려서 늦게 온다. 올 때까지 값 대신 — 를 보여준다. */
  status: GitStatus | null;
}) {
  const { info } = overview;
  const link = remoteLink(info.remoteUrl);
  const label = remoteLabel(info.remoteUrl);

  const tracking =
    status === null
      ? "확인 중"
      : status.ahead === null
        ? "추적 브랜치 없음"
        : `${status.ahead} ahead / ${status.behind ?? 0} behind`;

  return (
    <div className={styles.statRow}>
      <div>
        <p className={styles.statLabel}>Branch</p>
        <p className={styles.statValue}>{info.branch ?? "detached"}</p>
        <p className={styles.statSub}>{tracking}</p>
      </div>
      <div>
        <p className={styles.statLabel}>Uncommitted</p>
        <p
          className={
            status && status.files.length > 0
              ? styles.statWarn
              : styles.statValue
          }
        >
          {status ? status.files.length : "—"}
        </p>
        <p className={styles.statSub}>개 파일</p>
      </div>
      <div>
        <p className={styles.statLabel}>Commits</p>
        <p className={styles.statValue}>
          {status ? status.totalCommits : "—"}
        </p>
        <p className={styles.statSub}>브랜치 {overview.branchCount}개</p>
      </div>
      {link && (
        <div className={styles.remoteCell}>
          <span className={styles.remoteLabel}>{label}</span>
          <a
            className={styles.outlineButton}
            href={link}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="external" size={11} /> 열기
          </a>
        </div>
      )}
    </div>
  );
}

export default GitSummary;
