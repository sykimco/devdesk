import SectionHeading from "./SectionHeading";
import styles from "../NewProjectPage.module.css";

function BasicInfoSection() {
  return (
    <section className={styles.section} aria-labelledby="basic-info-title">
      <SectionHeading
        number={1}
        id="basic-info-title"
        title="기본 정보"
        description="프로젝트의 기본 정보를 입력하세요."
      />
      <div className={styles.basicGrid}>
        <label className={styles.field} htmlFor="project-name">
          <span>
            프로젝트 이름 <b>*</b>
          </span>
          <span className={styles.inputWithIcon}>
            <img src="/icons/new-project/folder.svg" alt="" />
            <input
              id="project-name"
              name="projectName"
              type="text"
              placeholder="예) Ashen Heaven"
              required
            />
          </span>
        </label>
        <label className={styles.field} htmlFor="project-description">
          <span>프로젝트 설명</span>
          <span className={styles.inputWithIcon}>
            <img src="/icons/new-project/document.svg" alt="" />
            <input
              id="project-description"
              name="description"
              type="text"
              placeholder="프로젝트에 대한 간단한 설명을 입력하세요. (선택)"
            />
          </span>
        </label>
      </div>
      <div className={styles.dateGrid}>
        <label className={styles.field} htmlFor="start-date">
          <span>시작일 (선택)</span>
          <span className={styles.inputWithIcon}>
            <img src="/icons/new-project/calendar.svg" alt="" />
            <input id="start-date" name="startDate" type="date" />
          </span>
        </label>
        <label className={styles.field} htmlFor="end-date">
          <span>마감일 (선택)</span>
          <span className={styles.inputWithIcon}>
            <img src="/icons/new-project/calendar.svg" alt="" />
            <input id="end-date" name="endDate" type="date" />
          </span>
        </label>
      </div>
    </section>
  );
}

export default BasicInfoSection;
