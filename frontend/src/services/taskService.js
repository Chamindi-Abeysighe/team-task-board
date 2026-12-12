import { apiRequest } from "./apiClient";

export function listTasks(projectId, { priority = "", search = "" } = {}) {
  const params = new URLSearchParams({ pageSize: "100" });
  if (priority) params.set("priority", priority);
  if (search.trim()) params.set("search", search.trim());
  return apiRequest(`/api/projects/${projectId}/tasks?${params}`);
}

export const createTask = (projectId, task) =>
  apiRequest(`/api/projects/${projectId}/tasks`, { method: "POST", body: task });

export const updateTask = (taskId, task) =>
  apiRequest(`/api/tasks/${taskId}`, { method: "PUT", body: task });

export const deleteTask = (taskId) =>
  apiRequest(`/api/tasks/${taskId}`, { method: "DELETE" });

// The API's PUT replaces the whole task, so we always send every field
export const toPayload = (task) => ({
  title: task.title,
  description: task.description,
  status: task.status,
  priority: task.priority,
  dueDate: task.dueDate,
  assigneeId: task.assigneeId,
});