import { useState, type FormEvent } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { AppDispatch } from '../../../app/store';
import { createProject } from '../../../features/projects/projectSlice';
import type { CreateProjectInput } from '../../../../main/database/projectRepository';
import type { GitInfo } from '../../../shared/types/git';
import type { ProjectAnalysis } from '../../../shared/types/projectAnalysis';

function NewProjectPage() {
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();

    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const [projectPath, setProjectPath] = useState('');
    const [gitInfo, setGitInfo] = useState<GitInfo|null>(null);
    const [gitLoading,setGitLoading] = useState(false);
    const [gitEnabled, setGitEnabled] = useState(false);
    const [analysis, setAnalysis] = useState<ProjectAnalysis | null>(null);

    const [analysisLoading,setAnalysisLoading] = useState(false);
    const [analysisError, setAnalysisError] = useState('');

    const handleSelectFolder = async () => {
        const selectedPath = await window.devdesk.dialogs.selectFolder();

        if(!selectedPath) return;
        
        setProjectPath(selectedPath);

        setGitInfo(null);
        setGitEnabled(false);
        setAnalysis(null);
        setAnalysisError('');

        setGitLoading(true);
        setAnalysisLoading(true);

        const [gitResult, analysisResult] = await Promise.allSettled([
            window.devdesk.git.inspect(selectedPath),
            window.devdesk.projects.analyze(selectedPath),
        ]);

        if(gitResult.status === 'fulfilled') {
            setGitInfo(gitResult.value);
            setGitEnabled(gitResult.value.isRepo);
        } else {
            console.error('Git 검사 실패:', gitResult.reason);
        }

        if (analysisResult.status === 'fulfilled') {
            setAnalysis(analysisResult.value);
        } else {
            console.error('프로젝트 분석실패:',analysisResult.reason);
            setAnalysisError('프로젝트를 분석하지 못했습니다.');
        }

        setGitLoading(false);
        setAnalysisLoading(false);
        
    };

      const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!projectPath) {
            setSubmitError('프로젝트 폴더를 선택하세요.');
            return;
        }

        const formData = new FormData(event.currentTarget);
        const input: CreateProjectInput = {
            name: String(formData.get('projectName') ?? '').trim(),
            description: String(formData.get('description') ?? '').trim(),
            projectPath,
            startDate: String(formData.get('startDate') ?? ''),
            targetDate: String(formData.get('endDate') ?? ''),
        };

        setSubmitting(true);
        setSubmitError('');

        try {
            const projectId = await dispatch(createProject(input)).unwrap();
            navigate(`/projects/${projectId}`)
        } catch (error) {
            setSubmitError(
                error instanceof Error ? error.message : '프로젝트를 생성하지 못했습니다.',
        );
        } finally {
            setSubmitting(false);
        }
    };
        
    return (
        <main>
        <header>
            <p>Projects / New Project</p>
            <h1>New Project</h1>
            <p>새로운 프로젝트를 등록하고 사용할 기능을 설정하세요.</p>
        </header>

        <form onSubmit={handleSubmit}>
            <div>
            <div>
                <section aria-labelledby="basic-info-title">
                <header>
                    <span>1</span>
                    <h2 id="basic-info-title">기본 정보</h2>
                    <p>프로젝트의 기본 정보를 입력하세요.</p>
                </header>

                <label htmlFor="project-name">프로젝트 이름 *</label>
                <input
                    id="project-name"
                    name="projectName"
                    type="text"
                    placeholder="예) Ashen Heaven"
                    required
                />

                <label htmlFor="project-description">설명</label>
                <textarea
                    id="project-description"
                    name="description"
                    placeholder="프로젝트에 대한 간단한 설명을 입력하세요. (선택)"
                />

                <label htmlFor="start-date">시작일 (선택)</label>
                <input id="start-date" name="startDate" type="date" />

                <label htmlFor="end-date">마감일 (선택)</label>
                <input id="end-date" name="endDate" type="date" />
                </section>

                <section aria-labelledby="project-folder-title">
                <header>
                    <span>2</span>
                    <h2 id="project-folder-title">프로젝트 폴더</h2>
                    <p>소스코드가 있는 프로젝트 폴더를 선택하세요.</p>
                </header>

                <label htmlFor="project-folder">폴더 경로</label>
                <input
                    id="project-folder"
                    name="projectFolder"
                    type="text"
                    value={projectPath}
                    placeholder='프로젝트 폴더를 선택하세요.'
                    readOnly
                />
                <button 
                    type="button"
                    onClick={handleSelectFolder}
                    >폴더 선택
                    </button>

                <p>
                    선택한 폴더는 로컬에서만 사용되며, 파일이 외부로 전송되지
                    않습니다.
                </p>

                </section>

                <section aria-labelledby="project-features-title">
                <header>
                    <span>3</span>
                    <h2 id="project-features-title">프로젝트 기능 선택</h2>
                    <p>
                    이 프로젝트에서 사용할 기능을 선택하세요. 나중에 언제든지
                    변경할 수 있습니다.
                    </p>
                </header>

                <fieldset>
                    <legend>사용할 기능</legend>

                    <label>
                    <input type="checkbox" name="features" value="todo" defaultChecked />
                    <strong>TODO</strong>
                    <small>개발 작업 및 진행 상태 관리</small>
                    </label>

                    <label>
                    <input
                        type="checkbox"
                        name="features"
                        value="sessions"
                        defaultChecked
                    />
                    <strong>Sessions</strong>
                    <small>개발 시간 기록 및 분석</small>
                    </label>

                    <label>
                    <input 
                        type="checkbox" 
                        name="features" 
                        value="git"
                        checked={gitEnabled}
                        onChange={(e)=> setGitEnabled(e.target.checked)} 
                        disabled={!gitInfo?.isRepo}
                        />
                    <strong>Git</strong>
                    <small>브랜치와 커밋 변경 내역</small>
                    </label>

                    {gitLoading && <p>Git 저장소 확인 중...</p>}

                    {gitInfo && (
                        <div>
                            {gitInfo.isRepo ? (
                                <>
                                    <p>Git이 감지되었습니다.</p>
                                    <p>branch: {gitInfo.branch ?? 'Detached HEAD'}</p>
                                    <p>repo: {gitInfo.remoteUrl??'등록되지 않음'}</p>
                                </>
                            ): (
                                <p>Git 저장소가 없는 폴더입니다.</p>
                            )}
                        </div>
                    )}

                    <label>
                    <input
                        type="checkbox"
                        name="features"
                        value="codeMap"
                        defaultChecked
                    />
                    <strong>Code Map</strong>
                    <small>클래스·컴포넌트 의존성 분석</small>
                    </label>

                    <label>
                    <input
                        type="checkbox"
                        name="features"
                        value="dataMap"
                        defaultChecked
                    />
                    <strong>Data Map</strong>
                    <small>JSON 구조 및 참조 관계 분석</small>
                    </label>
         
                </fieldset>
                </section>
            </div>

            <aside aria-labelledby="analysis-title">
                <header>
                <span>4</span>
                <h2 id="analysis-title">자동 분석 결과</h2>
                <p>선택한 폴더를 분석하여 프로젝트 정보를 감지했습니다.</p>
                </header>

                {!projectPath && (
                    <p>프로젝트 폴더를 먼저 선택하세요.</p>
                )}

                {analysisLoading && (
                    <p>프로젝트 분석 중...</p>
                )}

                {analysis && !analysisLoading && (
                    <>
                        <section>
                            <h3>
                                {analysis.partial 
                                    ? '부분 분석이 완료되었습니다.'
                                    : '분석이 완료되었습니다.'
                                }
                            </h3>
                        </section>

                        <section>
                            <h3>감지된 기술 스택</h3>
                            <ul>
                                {analysis.techStack.map((tech)=>(
                                    <li key={tech}>{tech}</li>
                                ))}
                            </ul>
                        </section>

                        <section>
                            <h3>발견된 주요 파일</h3>

                            <dl>
                                {analysis.keyFiles.map((file)=>(
                                    <div key={file.path}>
                                        <dt>{file.path}</dt>
                                        <dt>{file.description}</dt>
                                    </div>
                                ))}
                            </dl>
                        </section>

                        <section>
                            <h3>분석 통계</h3>

                            <dl>
                                <div>
                                    <dt>소스 파일</dt>
                                    <dd>{analysis.stats.sourceFiles}개</dd>
                                </div>

                                <div>
                                    <dt>JSON 파일</dt>
                                    <dd>{analysis.stats.jsonFiles}개</dd>
                                </div>

                                <div>
                                    <dt>전체 파일</dt>
                                    <dd>{analysis.stats.totalFiles}개</dd>
                                </div>

                                <div>
                                    <dt>빌드/패키지 도구</dt>
                                    <dd>{analysis.buildTools.join(', ')|| '미감지'}</dd>
                                </div>

                                <div>
                                    <dt>Git 저장소</dt>
                                    <dd>{gitInfo?.isRepo ? '감지됨' : '미감지'}</dd>
                                </div>
                            </dl>
                        </section>

                        {analysis.partial && (
                            <p>
                                일부 폴더 또는 파일은 분석 범위에서 제외되었습니다.
                                표시된 파일 개수는 부분 집계입니다.
                            </p>
                        )}
                    </>
                )}
            </aside>
            </div>

            <footer>
            <button type="button">취소</button>
            {submitError && <p role="alert">{submitError}</p>}
            <button type="submit" disabled={submitting}>
                {submitting ? '생성 중...' : '프로젝트 생성'}
            </button>
            </footer>
        </form>
        </main>
    );
    }

export default NewProjectPage