import type { PlanItem, PlanVersion } from "../../../../shared/types/plan";
import { MoreButton } from "../../../../shared/components/MoreButton";
import styles from "../PlanContent.module.css";

type FeatureListProps = {
  items: PlanItem[];
  versions: PlanVersion[];
  selectedVersionId: string;
  onSelectVersion: (id: string) => void;
};

const statusLabels = {
  planned: "예정",
  in_progress: "진행 중",
  completed: "완료",
} as const;
const statusProgress = { planned: 0, in_progress: 50, completed: 100 } as const;

function FeatureList({
  items,
  versions,
  selectedVersionId,
  onSelectVersion,
}: FeatureListProps) {
  const visibleItems =
    selectedVersionId === "all"
      ? items
      : items.filter((item) => item.versionId === selectedVersionId);

  return (
    <section className={styles.panel} aria-labelledby="feature-plan-title">
      <header className={styles.featureHeading}>
        <div>
          <h2 className={styles.sectionTitle} id="feature-plan-title">
            핵심 기능 계획 <span title="등록된 핵심 기능">ⓘ</span>
          </h2>
          <p>버전별 주요 개발 계획입니다.</p>
        </div>
        <select
          aria-label="버전 필터"
          value={selectedVersionId}
          onChange={(event) => onSelectVersion(event.target.value)}
        >
          <option value="all">전체 버전</option>
          {versions.map((version) => (
            <option key={version.id} value={version.id}>
              {version.version} {version.name}
            </option>
          ))}
        </select>
      </header>
      {visibleItems.length > 0 && (
        <div className={styles.tableScroll}>
          <table className={styles.featureTable}>
            <thead>
              <tr>
                <th>#</th>
                <th>기능</th>
                <th>상태</th>
                <th>진행률</th>
                <th>연결된 TODO</th>
                <th>버전</th>
                <th aria-label="기타" />
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((item, index) => {
                const version = versions.find(
                  (entry) => entry.id === item.versionId,
                );
                const progress = statusProgress[item.status];
                return (
                  <tr key={item.id}>
                    <td>
                      <span className={styles.indexBadge}>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </td>
                    <td>
                      <strong>{item.name}</strong>
                      <p>{item.description}</p>
                    </td>
                    <td>
                      <span
                        className={`${styles.statusBadge} ${styles[item.status]}`}
                      >
                        {statusLabels[item.status]}
                      </span>
                    </td>
                    <td>
                      <div className={styles.rowProgress}>
                        <span>
                          <i style={{ width: `${progress}%` }} />
                        </span>
                        <small>{progress}%</small>
                      </div>
                    </td>
                    <td className={styles.pendingData}>연동 예정</td>
                    <td>
                      <span className={styles.versionBadge}>
                        {version?.version ?? "—"}
                      </span>
                    </td>
                    <td>
                      <MoreButton label={`${item.name} 더보기`} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {items.length > 0 && visibleItems.length === 0 && (
        <p className={styles.noFeatures}>
          이 버전에 등록된 핵심 기능이 없습니다.
        </p>
      )}
      <button type="button" className={styles.addFeatureButton} disabled>
        ＋ 핵심 기능 추가
      </button>
      {items.length > 0 && (
        <p className={styles.tableNote}>
          진행률은 현재 기능 상태의 표시값입니다. TODO 연동은 추후 제공됩니다.
        </p>
      )}
    </section>
  );
}

export default FeatureList;
