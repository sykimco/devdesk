import { configureStore } from "@reduxjs/toolkit";
import { projectSlice } from "../features/projects/projectSlice";
import { planSlice } from "../features/plans/planSlice";

export const store = configureStore({
  reducer: {
    projects: projectSlice.reducer,
    plans: planSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
