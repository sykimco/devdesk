import type { GitInfo } from "../../../../shared/types/git";
import SectionHeading from "./SectionHeading";
import styles from "../NewProjectPage.module.css";

type Props = {
  gitInfo: GitInfo | null;
  gitLoading: boolean;
  gitEnabled: boolean;
  onGitEnabledChange: (enabled: boolean) => void;
};

const features = [
  {
    value: "todo",
    name: "TODO",
    description: "개발 작업 및 진행 상태 관리",
    icon: "todo.svg",
  },
  {
    value: "sessions",
    name: "Time Tracker",
    description: "개발 시간 기록 및 분석",
    icon: "time-tracker.svg",
  },
  {
    value: "codeMap",
    name: "Code Map",
    description: "클래스·컴포넌트 의존성 분석",
    icon: "code-map.svg",
  },
  {
    value: "dataMap",
    name: "Data Map",
    description: "JSON 구조 및 참조 관계 분석",
    icon: "data-map.svg",
  },
] as const;

function FeatureSelectionSection({
  gitInfo,
  gitLoading,
  gitEnabled,
  onGitEnabledChange,
}: Props) {
  return (
    <section
      className={styles.section}
      aria-labelledby="project-features-title"
    >
      <SectionHeading
        number={3}
        id="project-features-title"
        title="프로젝트 기능 선택"
        description="이 프로젝트에서 사용할 기능을 선택하세요. 나중에 언제든지 변경할 수 있습니다."
      />
      <fieldset className={styles.featureGrid}>
        <legend className={styles.visuallyHidden}>사용할 기능</legend>
        {features.slice(0, 2).map((feature) => (
          <label className={styles.featureCard} key={feature.value}>
            <input
              type="checkbox"
              name="features"
              value={feature.value}
              defaultChecked
            />
            <img src={`/icons/new-project/${feature.icon}`} alt="" />
            <span>
              <strong>{feature.name}</strong>
              <small>{feature.description}</small>
            </span>
          </label>
        ))}
        <label
          className={`${styles.featureCard} ${!gitInfo?.isRepo ? styles.featureUnavailable : ""}`}
        >
          <input
            type="checkbox"
            name="features"
            value="git"
            checked={gitEnabled}
            onChange={(event) => onGitEnabledChange(event.target.checked)}
            disabled={!gitInfo?.isRepo}
          />
          <img src="/icons/new-project/git.svg" alt="" />
          <span>
            <strong>Git</strong>
            <small>브랜치와 커밋 변경 내역</small>
          </span>
        </label>
        {features.slice(2).map((feature) => (
          <label className={styles.featureCard} key={feature.value}>
            <input
              type="checkbox"
              name="features"
              value={feature.value}
              defaultChecked
            />
            <img src={`/icons/new-project/${feature.icon}`} alt="" />
            <span>
              <strong>{feature.name}</strong>
              <small>{feature.description}</small>
            </span>
          </label>
        ))}
      </fieldset>
      {(gitLoading || gitInfo) && (
        <p className={styles.gitStatus}>
          {gitLoading
            ? "Git 저장소 확인 중..."
            : gitInfo?.isRepo
              ? `Git 감지됨 · ${gitInfo.branch ?? "Detached HEAD"} · ${gitInfo.remoteUrl ?? "원격 저장소 없음"}`
              : "Git 저장소가 없는 폴더입니다."}
        </p>
      )}
    </section>
  );
}

export default FeatureSelectionSection;
