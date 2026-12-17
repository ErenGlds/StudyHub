import { request } from "./request.js";

export const createCourse = (body) =>
  request("/api/courses", { method: "POST", body });

export const updateCourse = (id, body) =>
  request(`/api/courses/${id}`, { method: "PUT", body });

export const deleteCourse = (id) =>
  request(`/api/courses/${id}`, { method: "DELETE" });

export const createAssessment = (courseId, body) =>
  request(`/api/courses/${courseId}/assessments`, { method: "POST", body });

export const updateAssessment = (id, body) =>
  request(`/api/assessments/${id}`, { method: "PUT", body });

export const deleteAssessment = (id) =>
  request(`/api/assessments/${id}`, { method: "DELETE" });
