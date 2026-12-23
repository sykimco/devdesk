import { useCallback, useEffect, useState } from "react";
import type { TimeTrackerSnapshot } from "../../shared/types/timeTracker";

export function useTimeTracker(projectId: string | undefined) {
  const [snapshot, setSnapshot] = useState<TimeTrackerSnapshot | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!projectId) {
      setSnapshot(null);
      return;
    }
    try {
      const [next, active] = await Promise.all([
        window.devdesk.timeTracker.snapshot(projectId),
        window.devdesk.timeTracker.active(),
      ]);
      setSnapshot(next);
      setActiveProjectId(active?.isRunning ? active.projectId : null);
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "작업 시간을 불러오지 못했습니다.",
      );
    }
  }, [projectId]);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => void refresh(), 1000);
    return () => window.clearInterval(interval);
  }, [refresh]);

  const start = async () => {
    if (!projectId || (activeProjectId && activeProjectId !== projectId)) return;
    try {
      setSnapshot(await window.devdesk.timeTracker.start(projectId));
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? // IPC 를 건너온 오류는 "Error invoking remote method ..." 가 앞에 붙는다.
            cause.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, "")
          : "시간 측정을 시작하지 못했습니다.",
      );
      void refresh();
    }
  };

  const pause = async () => {
    if (!projectId) return;
    try {
      setSnapshot(await window.devdesk.timeTracker.pause(projectId));
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "시간 측정을 멈추지 못했습니다.",
      );
    }
  };

  return {
    snapshot: snapshot?.projectId === projectId ? snapshot : null,
    /** 다른 프로젝트가 측정 중이면 그 프로젝트 id. 이 프로젝트의 시작 버튼을 막는 데 쓴다 */
    blockedByProjectId:
      activeProjectId && activeProjectId !== projectId ? activeProjectId : null,
    error,
    refresh,
    start,
    pause,
  };
}
