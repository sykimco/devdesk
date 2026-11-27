import { configureStore } from "@reduxjs/toolkit";
import { projectSlice } from "../features/projects/projectSlice";
import { planSlice } from "../features/plans/planSlice";
import { timeTrackerSlice } from "../features/time-tracker/timeTrackerSlice";

export const store = configureStore({
  reducer: {
    projects: projectSlice.reducer,
    plans: planSlice.reducer,
    timeTrackers: timeTrackerSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
