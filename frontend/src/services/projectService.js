import { apiRequest } from "./apiClient";

export const listProjects = () => apiRequest("/api/projects");

export const createProject = (name) =>
  apiRequest("/api/projects", { method: "POST", body: { name } });