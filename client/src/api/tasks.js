import { request } from "./request.js";

export function fetchTasks(params = {}) {
  const search = new URLSearchParams();
  if (params.status) search.set("status", params.status);
  if (params.course) search.set("course", params.course);
  if (params.page) search.set("page", String(params.page));
  if (params.limit) search.set("limit", String(params.limit));

  const qs = search.toString();
  return request(qs ? `/api/tasks?${qs}` : "/api/tasks");
}

export function fetchTask(id) {
  return request(`/api/tasks/${encodeURIComponent(id)}`);
}

export function createTask(payload) {
  return request("/api/tasks", {
    method: "POST",
    body: payload,
  });
}

export function updateTask(id, payload) {
  return request(`/api/tasks/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: payload,
  });
}

export function deleteTask(id) {
  return request(`/api/tasks/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
