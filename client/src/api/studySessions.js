import { request } from "./request.js";

export const createSession = (body) =>
  request("/api/study-sessions", { method: "POST", body });

export const deleteSession = (id) =>
  request(`/api/study-sessions/${id}`, { method: "DELETE" });
