import type { ProjectAnalysis } from "../../../../shared/types/projectAnalysis";
import SectionHeading from "./SectionHeading";
import styles from "../NewProjectPage.module.css";

type Props = {
  projectPath: string;
  analysis: ProjectAnalysis | null;
  analysisLoading: boolean;
  analysisError: string;
};

function AnalysisResultsSection({
  projectPath,
  analysis,
  analysisLoading,
  analysisError,
}: Props) {
  return (
    <section className={styles.section} aria-labelledby="analysis-title">
      <SectionHeading
        number={4}
        id="analysis-title"
        title="자동 분석 결과"
        description="선택한 폴더를 분석하여 프로젝트 정보를 감지합니다."
      />
      <div className={styles.analysisBox}>
        {!projectPath && (
          <div className={styles.analysisEmpty}>
            <img src="/icons/new-project/search.svg" alt="" />
            <strong>프로젝트 폴더를 먼저 선택하세요.</strong>
            <span>
              폴더를 선택하면 프로젝트 정보가 자동으로 분석되어 표시됩니다.
            </span>
          </div>
        )}
        {analysisLoading && <p role="status">프로젝트 분석 중...</p>}
        {analysisError && <p role="alert">{analysisError}</p>}
        {analysis && !analysisLoading && (
          <div className={styles.analysisResults}>
            <div className={styles.analysisSummary}>
              <strong>
                {analysis.partial ? "부분 분석 완료" : "분석 완료"}
              </strong>
              <span>
                전체 파일 {analysis.stats.totalFiles}개 · 소스 파일{" "}
                {analysis.stats.sourceFiles}개 · JSON 파일{" "}
                {analysis.stats.jsonFiles}개
              </span>
            </div>
            <div>
              <h3>감지된 기술 스택</h3>
              <p>
                {analysis.techStack.length
                  ? analysis.techStack.join(" · ")
                  : "감지되지 않았습니다."}
              </p>
            </div>
            <div>
              <h3>빌드·패키지 도구</h3>
              <p>{analysis.buildTools.join(" · ") || "감지되지 않았습니다."}</p>
            </div>
            {analysis.keyFiles.length > 0 && (
              <div>
                <h3>발견된 주요 파일</h3>
                <ul>
                  {analysis.keyFiles.map((file) => (
                    <li key={file.path}>
                      <strong>{file.path}</strong>
                      <span>{file.description}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {analysis.partial && (
              <p>
                일부 폴더 또는 파일은 분석 범위에서 제외되었습니다. 파일 개수는
                부분 집계입니다.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default AnalysisResultsSection;
