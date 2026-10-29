import type { ProjectRecord } from "../../../../main/database/projectRepository";
import { Icon } from "../../../shared/components/ui";
import styles from "../OverviewPage.module.css";

type ContinueWorkingProps = { project: ProjectRecord };

function ContinueWorking({ project }: ContinueWorkingProps) {
  return (
    <section
      className={`${styles.panel} ${styles.continuePanel}`}
      aria-labelledby="continue-working-title"
    >
      <header className={styles.sectionHeader}>
        <span className={styles.headIcon}>
          <Icon name="play" size={16} />
        </span>
        <div>
          <h2 id="continue-working-title">Continue Working</h2>
          <p>최근 작업 내용을 확인하고 이어서 개발을 진행하세요.</p>
        </div>
      </header>
      <div className={styles.continueGrid}>
        <article className={styles.workCard}>
          <div className={styles.workCardTitle}>
            <span className={styles.blueIcon}>▣</span>
            <h3>마지막으로 작업한 내용</h3>
            <span className={styles.activePill}>● 진행 중</span>
          </div>
          <h4>전투 상태 이상 시스템 구현</h4>
          <p className={styles.workDescription}>
            StatusType 추가 및 HP/MP 회복 로직 분리, SkillEffectData 구조 수정
          </p>
          <dl className={styles.detailList}>
            <div>
              <dt>마지막 작업</dt>
              <dd>2026-09-30 14:02 (3일 전)</dd>
            </div>
            <div>
              <dt>누적 작업 시간</dt>
              <dd>3h 42m</dd>
            </div>
            <div>
              <dt>연결된 TODO</dt>
              <dd className={styles.linkText}>#12 상태 이상 시스템</dd>
            </div>
            <div>
              <dt>작업 메모</dt>
              <dd>SkillEffectData 구조 수정, HP/MP 회복 로직 분리 완료.</dd>
            </div>
          </dl>
        </article>
        <article className={styles.workCard}>
          <div className={styles.workCardTitle}>
            <span className={styles.blueIcon}>▣</span>
            <h3>다음에 진행할 작업</h3>
            <span className={styles.highPill}>High</span>
          </div>
          <h4>Poison Damage 구현</h4>
          <p className={styles.workDescription}>
            Poison 상태의 지속 데미지 처리, 스택 적용 및 해제 로직 구현
          </p>
          <dl className={styles.detailList}>
            <div>
              <dt>예상 작업 시간</dt>
              <dd>2h 30m</dd>
            </div>
            <div>
              <dt>관련 모듈</dt>
              <dd>BattleService, StatusEffect</dd>
            </div>
            <div>
              <dt>연결된 TODO</dt>
              <dd className={styles.linkText}>#19 상태 이상 데미지</dd>
            </div>
            <div>
              <dt>우선순위</dt>
              <dd className={styles.redText}>● High</dd>
            </div>
          </dl>
          <div className={styles.workActions}>
            <button type="button" className={styles.primaryButton}>
              <Icon name="play" size={13} /> 이어서 작업하기
            </button>
            <button type="button" className={styles.secondaryButton}>
              TODO 보기 →
            </button>
          </div>
        </article>
      </div>
      <span className={styles.srOnly}>현재 프로젝트: {project.name}</span>
    </section>
  );
}

export default ContinueWorking;
