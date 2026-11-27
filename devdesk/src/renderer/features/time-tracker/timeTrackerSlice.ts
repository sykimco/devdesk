import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import {
  getLocalDateKey,
  getTodayElapsedMs,
  type TimeTracker,
} from "./timeTracker";

interface TimeTrackersState {
  byProject: Record<string, TimeTracker>;
}

const initialState: TimeTrackersState = { byProject: {} };

export const timeTrackerSlice = createSlice({
  name: "timeTrackers",
  initialState,
  reducers: {
    startTracking(
      state,
      action: PayloadAction<{ projectId: string; now: number }>,
    ) {
      const { projectId, now } = action.payload;
      const existing = state.byProject[projectId];
      if (existing?.startedAt != null) return;
      const dateKey = getLocalDateKey(now);
      state.byProject[projectId] = {
        dateKey,
        elapsedMs: existing?.dateKey === dateKey ? existing.elapsedMs : 0,
        startedAt: now,
      };
    },
    pauseTracking(
      state,
      action: PayloadAction<{ projectId: string; now: number }>,
    ) {
      const { projectId, now } = action.payload;
      const existing = state.byProject[projectId];
      if (!existing || existing.startedAt === null) return;
      state.byProject[projectId] = {
        dateKey: getLocalDateKey(now),
        elapsedMs: getTodayElapsedMs(existing, now),
        startedAt: null,
      };
    },
  },
});

export const { startTracking, pauseTracking } = timeTrackerSlice.actions;
