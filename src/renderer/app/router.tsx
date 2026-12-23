import { createHashRouter, Navigate } from "react-router-dom";
import App from "./App";
import DashboardPage from "../pages/dashboard/DashboardPage";
import ProjectDetailPage from "../pages/projects/ProjectDetailPage";
import NewProjectPage from "../pages/form/project/NewProjectPage";
import TimeTrackerPage from "../pages/time-tracker/TimeTrackerPage";
import SearchPage from "../pages/search/SearchPage";

export const router = createHashRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "projects", element: <Navigate to="/" replace /> },
      { path: "projects/new", element: <NewProjectPage /> },
      { path: "projects/:id", element: <ProjectDetailPage /> },
      { path: "time-tracker", element: <TimeTrackerPage /> },
      { path: "sessions", element: <Navigate to="/time-tracker" replace /> },
      { path: "search", element: <SearchPage /> },
    ],
  },
]);
