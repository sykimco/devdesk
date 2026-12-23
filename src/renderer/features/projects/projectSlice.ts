import { createAsyncThunk,createSlice } from '@reduxjs/toolkit';
import type { ProjectRecord,CreateProjectInput } from '../../../main/database/projectRepository';

export const fetchProjects = createAsyncThunk(
  'projects/fetchAll',
  async () => {
    return await window.devdesk.projects.list();
  }
);

export const createProject = createAsyncThunk(
  'projects/create',
  async (input: CreateProjectInput, { dispatch }) => {
    const projectId = await window.devdesk.projects.create(input);

    // 저장 완료 후 프로젝트 목록 갱신
    await dispatch(fetchProjects()).unwrap();

    return projectId;
  }
);

export const setProjectPinned = createAsyncThunk(
  "projects/setPinned",
  async (
    { projectId, pinned }: { projectId: string; pinned: boolean },
    { dispatch },
  ) => {
    const result = await window.devdesk.projects.setPinned(projectId, pinned);
    if (result.ok) {
      await dispatch(fetchProjects()).unwrap();
    }
    return result;
  },
);

/** 고정 하나를 풀고 다른 하나를 고정한다. 한도가 찼을 때 모달에서 쓴다. */
export const swapProjectPinned = createAsyncThunk(
  "projects/swapPinned",
  async (
    { unpinProjectId, pinProjectId }: { unpinProjectId: string; pinProjectId: string },
    { dispatch },
  ) => {
    await window.devdesk.projects.swapPinned(unpinProjectId, pinProjectId);
    await dispatch(fetchProjects()).unwrap();
  },
);

export const projectSlice = createSlice({
  name: 'projects',
  initialState: {
    items: [] as ProjectRecord[],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchProjects.fulfilled, (state, action) => {
      state.items = action.payload;
    });
  },
});
