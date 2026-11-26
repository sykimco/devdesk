import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type {
  CreatePlanItemInput,
  CreatePlanVersionInput,
  PlanSnapshot,
  UpdatePlanItemInput,
  UpdatePlanVersionInput,
  CreatePlanInput,
} from "../../shared/types/plan";

interface ProjectPlanState {
  status: "idle" | "loading" | "succeeded" | "failed";
  data: PlanSnapshot | null;
  error: string | null;
}

interface PlansState {
  byProject: Record<string, ProjectPlanState>;
}

const initialState: PlansState = {
  byProject: {},
};

export const fetchPlan = createAsyncThunk(
  "plans/fetch",
  async (projectId: string) => {
    const data = await window.devdesk.plans.list(projectId);
    return { projectId, data };
  },
);

export const createPlan = createAsyncThunk(
  "plans/create",
  async (input: CreatePlanInput) => {
    const data = await window.devdesk.plans.create(input);
    return { projectId: input.projectId, data };
  },
);

export const createPlanVersion = createAsyncThunk(
  "plans/createVersion",
  async (input: CreatePlanVersionInput, { dispatch }) => {
    const id = await window.devdesk.plans.createVersion(input);
    await dispatch(fetchPlan(input.projectId)).unwrap();
    return id;
  },
);

export const updatePlanVersion = createAsyncThunk(
  "plans/updateVersion",
  async (input: UpdatePlanVersionInput, { dispatch }) => {
    await window.devdesk.plans.updateVersion(input);
    await dispatch(fetchPlan(input.projectId)).unwrap();
  },
);

export const updatePlanVersions = createAsyncThunk(
  "plans/updateVersions",
  async (
    {
      projectId,
      inputs,
    }: { projectId: string; inputs: UpdatePlanVersionInput[] },
    { dispatch },
  ) => {
    await window.devdesk.plans.updateVersions(projectId, inputs);
    await dispatch(fetchPlan(projectId)).unwrap();
  },
);

export const deletePlanVersions = createAsyncThunk(
  "plans/deleteVersions",
  async (
    { projectId, versionIds }: { projectId: string; versionIds: string[] },
    { dispatch },
  ) => {
    await window.devdesk.plans.deleteVersions(projectId, versionIds);
    await dispatch(fetchPlan(projectId)).unwrap();
  },
);

export const deletePlanVersion = createAsyncThunk(
  "plans/deleteVersion",
  async (
    { projectId, versionId }: { projectId: string; versionId: string },
    { dispatch },
  ) => {
    await window.devdesk.plans.deleteVersion(projectId, versionId);
    await dispatch(fetchPlan(projectId)).unwrap();
  },
);

export const createPlanItem = createAsyncThunk(
  "plans/createItem",
  async (input: CreatePlanItemInput, { dispatch }) => {
    const id = await window.devdesk.plans.createItem(input);
    await dispatch(fetchPlan(input.projectId)).unwrap();
    return id;
  },
);

export const updatePlanItem = createAsyncThunk(
  "plans/updateItem",
  async (input: UpdatePlanItemInput, { dispatch }) => {
    await window.devdesk.plans.updateItem(input);
    await dispatch(fetchPlan(input.projectId)).unwrap();
  },
);

export const updatePlanItems = createAsyncThunk(
  "plans/updateItems",
  async (
    { projectId, inputs }: { projectId: string; inputs: UpdatePlanItemInput[] },
    { dispatch },
  ) => {
    await window.devdesk.plans.updateItems(projectId, inputs);
    await dispatch(fetchPlan(projectId)).unwrap();
  },
);

export const deletePlanItems = createAsyncThunk(
  "plans/deleteItems",
  async (
    { projectId, itemIds }: { projectId: string; itemIds: string[] },
    { dispatch },
  ) => {
    await window.devdesk.plans.deleteItems(projectId, itemIds);
    await dispatch(fetchPlan(projectId)).unwrap();
  },
);

export const deletePlanItem = createAsyncThunk(
  "plans/deleteItem",
  async (
    { projectId, itemId }: { projectId: string; itemId: string },
    { dispatch },
  ) => {
    await window.devdesk.plans.deleteItem(projectId, itemId);
    await dispatch(fetchPlan(projectId)).unwrap();
  },
);

export const planSlice = createSlice({
  name: "plans",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlan.pending, (state, action) => {
        const projectId = action.meta.arg;
        state.byProject[projectId] = {
          status: "loading",
          data: state.byProject[projectId]?.data ?? null,
          error: null,
        };
      })
      .addCase(fetchPlan.fulfilled, (state, action) => {
        const { projectId, data } = action.payload;
        state.byProject[projectId] = {
          status: "succeeded",
          data,
          error: null,
        };
      })
      .addCase(fetchPlan.rejected, (state, action) => {
        const projectId = action.meta.arg;
        state.byProject[projectId] = {
          status: "failed",
          data: state.byProject[projectId]?.data ?? null,
          error: action.error.message ?? "계획을 불러오지 못했습니다.",
        };
      })

      .addCase(createPlan.fulfilled, (state, action) => {
        const { projectId, data } = action.payload;

        state.byProject[projectId] = {
          status: "succeeded",
          data,
          error: null,
        };
      });
  },
});
