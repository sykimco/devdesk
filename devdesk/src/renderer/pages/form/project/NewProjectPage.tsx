import { useState, type FormEvent } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch } from "../../../app/store";
import { createProject } from "../../../features/projects/projectSlice";
import { getLocalDateKey } from "../../../features/time-tracker/timeTracker";
import type { CreateProjectInput } from "../../../../main/database/projectRepository";
import type { GitInfo } from "../../../shared/types/git";
import type { ProjectAnalysis } from "../../../shared/types/projectAnalysis";
import { Icon } from "../../../shared/components/ui";
import styles from "./NewProjectPage.module.css";
import { InlineLoading, Spinner } from "../../../shared/components/Spinner/Spinner";

/** C:\a\b\my-app → my-app */
const folderName = (folderPath: string) =>
  folderPath.replace(/[\\/]+$/, "").split(/[\\/]/).pop() ?? "";

/** https://github.com/a/b.git → github.com/a/b */
const shortRemote = (url: string) =>
  url.replace(/^[a-z]+:\/\//, "").replace(/^git@([^:]+):/, "$1/").replace(/\.git$/, "");

function NewProjectPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [projectPath, setProjectPath] = useState("");
  const [name, setName] = useState("");
  // 사용자가 이름을 직접 고쳤으면 폴더를 바꿔도 덮어쓰지 않는다.
  const [nameEdited, setNameEdited] = useState(false);
  const [gitInfo, setGitInfo] = useState<GitInfo | null>(null);
  const [analysis, setAnalysis] = useState<ProjectAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const selectFolder = async () => {
    const selectedPath = await window.devdesk.dialogs.selectFolder();
    if (!selectedPath) return;

    setProjectPath(selectedPath);
    if (!nameEdited) setName(folderName(selectedPath));
    setGitInfo(null);
    setAnalysis(null);
    setAnalysisError("");
    setAnalyzing(true);

    const [gitResult, analysisResult] = await Promise.allSettled([
      window.devdesk.git.inspect(selectedPath),
      window.devdesk.projects.analyze(selectedPath),
    ]);
    if (gitResult.status === "fulfilled") setGitInfo(gitResult.value);
    if (analysisResult.status === "fulfilled") setAnalysis(analysisResult.value);
    else setAnalysisError("폴더를 분석하지 못했어요. 프로젝트는 그대로 만들 수 있어요.");
    setAnalyzing(false);
  };

  const missing = !projectPath
    ? "폴더를 고르면 만들 수 있어요"
    : !name.trim()
      ? "이름을 적으면 만들 수 있어요"
      : "";

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (missing || submitting) return;

    const formData = new FormData(event.currentTarget);
    const input: CreateProjectInput = {
      name: name.trim(),
      description: String(formData.get("description") ?? "").trim(),
      projectPath,
      // 시작일은 입력받지 않고 만든 날로 둔다. 화면에는 쓰지 않지만 나중에 기간 계산에 쓸 수 있다.
      startDate: getLocalDateKey(Date.now()),
      targetDate: String(formData.get("targetDate") ?? ""),
    };

    setSubmitting(true);
    setSubmitError("");
    try {
      const projectId = await dispatch(createProject(input)).unwrap();
      navigate(`/projects/${projectId}`);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "프로젝트를 만들지 못했어요.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>새 프로젝트</h1>
        <p className={styles.subtitle}>폴더를 고르면 이름과 기술 스택을 채워 드려요.</p>
      </header>

      <form className={styles.form} onSubmit={submit}>
        <p className={styles.label}>
          폴더 <b>*</b>
        </p>
        {projectPath ? (
          <div className={styles.picked}>
            <img src="/icons/new-project/folder.svg" alt="" />
            <span className={styles.pickedPath} title={projectPath}>
              {projectPath}
            </span>
            <button type="button" className={styles.button} onClick={() => void selectFolder()}>
              바꾸기
            </button>
          </div>
        ) : (
          <button type="button" className={styles.drop} onClick={() => void selectFolder()}>
            <img src="/icons/new-project/folder-add.svg" alt="" />
            <span>
              <span className={styles.dropTitle}>폴더 고르기</span>
              <span className={styles.dropHint}>
                분석은 이 컴퓨터 안에서만 해요. 코드를 밖으로 보내지 않아요.
              </span>
            </span>
          </button>
        )}

        {analyzing && (
          <div className={styles.note}>
            <InlineLoading message="폴더를 분석하는 중이에요" />
          </div>
        )}
        {analysisError && (
          <p className={styles.note} role="alert">
            {analysisError}
          </p>
        )}
        {analysis && !analyzing && (
          <div className={styles.statRow}>
            <div>
              <p className={styles.statLabel}>Files</p>
              <p className={styles.statValue}>{analysis.stats.totalFiles}</p>
              <p className={styles.statSub}>
                소스 {analysis.stats.sourceFiles}개{analysis.partial ? ", 일부만 읽음" : ""}
              </p>
            </div>
            <div className={styles.statWide}>
              <p className={styles.statLabel}>Stack</p>
              <p className={styles.statText}>
                {analysis.techStack.length ? analysis.techStack.join(", ") : "감지 못 함"}
              </p>
              {analysis.buildTools.length > 0 && (
                <p className={styles.statSub}>{analysis.buildTools.join(", ")}</p>
              )}
            </div>
            <div className={styles.statWide}>
              <p className={styles.statLabel}>Git</p>
              {gitInfo?.isRepo ? (
                <>
                  <p className={styles.statText}>{gitInfo.branch ?? "Detached HEAD"}</p>
                  <p className={styles.statSub} title={gitInfo.remoteUrl ?? undefined}>
                    {gitInfo.remoteUrl ? shortRemote(gitInfo.remoteUrl) : "원격 저장소 없음"}
                  </p>
                </>
              ) : (
                <p className={styles.statText}>저장소 아님</p>
              )}
            </div>
          </div>
        )}

        <div className={styles.divider} />

        <label className={styles.label} htmlFor="project-name">
          이름 <b>*</b>
        </label>
        <input
          id="project-name"
          className={styles.input}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setNameEdited(true);
          }}
          placeholder="폴더를 고르면 폴더 이름이 들어가요"
          maxLength={100}
        />

        <label className={styles.label} htmlFor="project-description">
          설명 <span>선택</span>
        </label>
        <input
          id="project-description"
          name="description"
          className={styles.input}
          placeholder="한 줄로 적어 두면 프로젝트 목록에 보여요"
          maxLength={200}
        />

        <label className={styles.label} htmlFor="target-date">
          마감일 <span>선택</span>
        </label>
        <input id="target-date" name="targetDate" type="date" className={styles.dateInput} />

        <footer className={styles.actions}>
          <p className={submitError ? styles.error : styles.reason} role={submitError ? "alert" : undefined}>
            {submitError || missing}
          </p>
          <button type="button" className={styles.button} onClick={() => navigate("/projects")}>
            취소
          </button>
          <button
            type="submit"
            className={styles.primary}
            disabled={Boolean(missing) || submitting}
          >
            {submitting ? <Spinner size="sm" /> : <Icon name="check" size={13} />}
            {submitting ? "저장 중" : "프로젝트 만들기"}
          </button>
        </footer>
      </form>
    </main>
  );
}

export default NewProjectPage;
