import { useCallback, useEffect, useState } from "react";
import type { TimeTrackerSnapshot } from "../../shared/types/timeTracker";

export function useTimeTracker(projectId: string | undefined) {
  const [snapshot, setSnapshot] = useState<TimeTrackerSnapshot | null>(null);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!projectId) {
      setSnapshot(null);
      return;
    }
    try {
      const next = await window.devdesk.timeTracker.snapshot(projectId);
      setSnapshot(next);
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
    if (!projectId) return;
    try {
      setSnapshot(await window.devdesk.timeTracker.start(projectId));
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "시간 측정을 시작하지 못했습니다.",
      );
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
    error,
    refresh,
    start,
    pause,
  };
}
