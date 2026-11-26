import { useState, type FormEvent } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch } from "../../../app/store";
import { createProject } from "../../../features/projects/projectSlice";
import type { CreateProjectInput } from "../../../../main/database/projectRepository";
import type { GitInfo } from "../../../shared/types/git";
import type { ProjectAnalysis } from "../../../shared/types/projectAnalysis";
import BasicInfoSection from "./components/BasicInfoSection";
import ProjectFolderSection from "./components/ProjectFolderSection";
import FeatureSelectionSection from "./components/FeatureSelectionSection";
import AnalysisResultsSection from "./components/AnalysisResultsSection";
import styles from "./NewProjectPage.module.css";

function NewProjectPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [projectPath, setProjectPath] = useState("");
  const [gitInfo, setGitInfo] = useState<GitInfo | null>(null);
  const [gitLoading, setGitLoading] = useState(false);
  const [gitEnabled, setGitEnabled] = useState(false);
  const [analysis, setAnalysis] = useState<ProjectAnalysis | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  const handleSelectFolder = async () => {
    const selectedPath = await window.devdesk.dialogs.selectFolder();
    if (!selectedPath) return;

    setProjectPath(selectedPath);
    setGitInfo(null);
    setGitEnabled(false);
    setAnalysis(null);
    setAnalysisError("");
    setGitLoading(true);
    setAnalysisLoading(true);

    const [gitResult, analysisResult] = await Promise.allSettled([
      window.devdesk.git.inspect(selectedPath),
      window.devdesk.projects.analyze(selectedPath),
    ]);

    if (gitResult.status === "fulfilled") {
      setGitInfo(gitResult.value);
      setGitEnabled(gitResult.value.isRepo);
    } else {
      console.error("Git 검사 실패:", gitResult.reason);
    }

    if (analysisResult.status === "fulfilled") {
      setAnalysis(analysisResult.value);
    } else {
      console.error("프로젝트 분석 실패:", analysisResult.reason);
      setAnalysisError("프로젝트를 분석하지 못했습니다.");
    }

    setGitLoading(false);
    setAnalysisLoading(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!projectPath) {
      setSubmitError("프로젝트 폴더를 선택하세요.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const input: CreateProjectInput = {
      name: String(formData.get("projectName") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      projectPath,
      startDate: String(formData.get("startDate") ?? ""),
      targetDate: String(formData.get("endDate") ?? ""),
    };

    setSubmitting(true);
    setSubmitError("");
    try {
      const projectId = await dispatch(createProject(input)).unwrap();
      navigate(`/projects/${projectId}`);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "프로젝트를 생성하지 못했습니다.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <span className={styles.titleIcon}>
          <img src="/icons/new-project/folder-add.svg" alt="" />
        </span>
        <div>
          <h1>프로젝트 등록</h1>
          <p>새로운 프로젝트를 등록하고 사용할 기능을 설정하세요.</p>
        </div>
      </header>

      <form className={styles.form} onSubmit={handleSubmit}>
        <BasicInfoSection />
        <ProjectFolderSection
          projectPath={projectPath}
          onSelectFolder={handleSelectFolder}
        />
        <FeatureSelectionSection
          gitInfo={gitInfo}
          gitLoading={gitLoading}
          gitEnabled={gitEnabled}
          onGitEnabledChange={setGitEnabled}
        />
        <AnalysisResultsSection
          projectPath={projectPath}
          analysis={analysis}
          analysisLoading={analysisLoading}
          analysisError={analysisError}
        />
        <footer className={styles.actions}>
          {submitError && (
            <p className={styles.submitError} role="alert">
              {submitError}
            </p>
          )}
          <button
            className={styles.cancelButton}
            type="button"
            onClick={() => navigate("/projects")}
          >
            취소
          </button>
          <button
            className={styles.submitButton}
            type="submit"
            disabled={submitting}
          >
            <img src="/icons/new-project/check.svg" alt="" />
            {submitting ? "생성 중..." : "프로젝트 생성"}
          </button>
        </footer>
      </form>
    </main>
  );
}

export default NewProjectPage;
