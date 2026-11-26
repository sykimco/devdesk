import SectionHeading from "./SectionHeading";
import styles from "../NewProjectPage.module.css";

type Props = {
  projectPath: string;
  onSelectFolder: () => void;
};

function ProjectFolderSection({ projectPath, onSelectFolder }: Props) {
  return (
    <section className={styles.section} aria-labelledby="project-folder-title">
      <SectionHeading
        number={2}
        id="project-folder-title"
        title="프로젝트 폴더"
        description="소스코드가 있는 프로젝트 폴더를 선택하세요."
      />
      <div className={styles.folderRow}>
        <span className={styles.inputWithIcon}>
          <img src="/icons/new-project/folder.svg" alt="" />
          <input
            value={projectPath}
            placeholder="프로젝트 폴더 경로를 선택하세요."
            readOnly
            aria-label="프로젝트 폴더 경로"
          />
        </span>
        <button
          className={styles.folderButton}
          type="button"
          onClick={onSelectFolder}
        >
          <img src="/icons/new-project/folder.svg" alt="" />
          폴더 선택
        </button>
      </div>
      <p className={styles.localNote}>
        <img src="/icons/new-project/info.svg" alt="" />
        선택한 폴더는 로컬에서만 사용되며, 파일이 외부로 전송되지 않습니다.
      </p>
    </section>
  );
}

export default ProjectFolderSection;
