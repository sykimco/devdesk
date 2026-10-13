import { useState } from 'react';
import type { PlanItem, PlanSnapshot, PlanStatus } from '../../../shared/types/plan';

type PlanContentProps = {
  plan: PlanSnapshot;
};

const statusLabels: Record<PlanStatus, string> = {
  planned: '예정',
  in_progress: '진행 중',
  completed: '완료',
};

const priorityLabels: Record<PlanItem['priority'], string> = {
  high: '높음',
  medium: '보통',
  low: '낮음',
};

function PlanContent({ plan }: PlanContentProps) {
  const [selectedVersionId, setSelectedVersionId] = useState('all');
  const { versions, items } = plan;
  const visibleItems = selectedVersionId === 'all'
    ? items
    : items.filter((item) => item.versionId === selectedVersionId);
  const completedCount = items.filter((item) => item.status === 'completed').length;
  const inProgressCount = items.filter((item) => item.status === 'in_progress').length;
  const progress = items.length === 0
    ? 0
    : Math.round((completedCount / items.length) * 100);
  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
  const upcomingVersions = versions
    .filter((version) => version.targetDate && version.targetDate >= today)
    .sort((a, b) => (a.targetDate ?? '').localeCompare(b.targetDate ?? ''));

  return (
    <main>
      <section aria-labelledby="overall-progress-title">
        <h2 id="overall-progress-title">전체 진행률</h2>
        <p>{progress}%</p>
        <progress value={completedCount} max={items.length || 1}>
          {completedCount} / {items.length}
        </progress>
        <h3>{completedCount} / {items.length} 완료</h3>
        <p>전체 버전의 핵심 기능 기준</p>
        <p>핵심 기능의 완료 상태를 기준으로 계산합니다.</p>
        <dl>
          <div><dt>완료</dt><dd>{completedCount}개 기능</dd></div>
          <div><dt>진행 중</dt><dd>{inProgressCount}개 기능</dd></div>
          <div><dt>전체</dt><dd>{items.length}개 기능</dd></div>
        </dl>
      </section>

      <section aria-labelledby="feature-plan-title">
        <header>
          <div>
            <h2 id="feature-plan-title">핵심 기능 계획</h2>
            <p>등록된 핵심 기능과 목표 버전을 확인합니다.</p>
          </div>
          <label>
            버전
            <select
              value={selectedVersionId}
              onChange={(event) => setSelectedVersionId(event.target.value)}
            >
              <option value="all">전체 버전</option>
              {versions.map((version) => (
                <option key={version.id} value={version.id}>
                  {version.version} {version.name}
                </option>
              ))}
            </select>
          </label>
        </header>
        {visibleItems.length === 0 ? (
          <p>이 버전에 등록된 핵심 기능이 없습니다.</p>
        ) : (
          <ol>
            {visibleItems.map((item, index) => {
              const version = versions.find((entry) => entry.id === item.versionId);
              return (
                <li key={item.id}>
                  <article>
                    <p>{String(index + 1).padStart(2, '0')}</p>
                    <h3>{item.name}</h3>
                    {item.description && <p>{item.description}</p>}
                    <p>상태: {statusLabels[item.status]}</p>
                    <p>우선순위: {priorityLabels[item.priority]}</p>
                    <p>버전: {version ? `${version.version} ${version.name}` : '미지정'}</p>
                    {item.targetDate && <p>목표 완료일: {item.targetDate}</p>}
                    {item.acceptanceCriteria && <p>완료 조건: {item.acceptanceCriteria}</p>}
                  </article>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <aside aria-label="계획 요약">
        <section aria-labelledby="milestones-title">
          <h2 id="milestones-title">마일스톤</h2>
          <ol>
            {versions.map((version) => {
              const versionItems = items.filter((item) => item.versionId === version.id);
              const versionCompleted = versionItems.filter(
                (item) => item.status === 'completed',
              ).length;
              return (
                <li key={version.id}>
                  <h3>{version.version} {version.name}</h3>
                  {version.goal && <p>{version.goal}</p>}
                  <p>목표일: {version.targetDate ?? '미정'}</p>
                  <p>{versionCompleted} / {versionItems.length} 완료</p>
                  <ul>
                    {versionItems.map((item) => (
                      <li key={item.id}>{item.name} — {statusLabels[item.status]}</li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        </section>

        <section aria-labelledby="upcoming-goals-title">
          <h2 id="upcoming-goals-title">다가오는 목표</h2>
          {upcomingVersions.length === 0 ? (
            <p>예정된 목표일이 없습니다.</p>
          ) : (
            <ul>
              {upcomingVersions.map((version) => (
                <li key={version.id}>
                  {version.version} {version.name} — {version.targetDate}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="version-scope-title">
          <h2 id="version-scope-title">버전 범위</h2>
          <ul>
            {versions.map((version) => {
              const versionItems = items.filter((item) => item.versionId === version.id);
              const versionCompleted = versionItems.filter(
                (item) => item.status === 'completed',
              ).length;
              return (
                <li key={version.id}>
                  <span>{version.version} {version.name}</span>
                  <progress value={versionCompleted} max={versionItems.length || 1}>
                    {versionCompleted} / {versionItems.length}
                  </progress>
                  <span>{versionCompleted} / {versionItems.length}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </aside>
    </main>
  );
}

export default PlanContent;
