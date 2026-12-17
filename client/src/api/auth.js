import { request } from "./request.js";

export function login(email, password) {
  return request("/api/auth/login", {
    method: "POST",
    body: { email, password },
    authenticated: false,
  });
}

export function register(name, email, password) {
  return request("/api/auth/register", {
    method: "POST",
    body: { name, email, password },
    authenticated: false,
  });
}

export function fetchMe(signal) {
  return request("/api/auth/me", { signal });
}
