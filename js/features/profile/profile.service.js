import { apiFetch } from "../../shared/api.js";

export function getProfile() {
  return apiFetch("/profile");
}

export function saveProfile(changes) {
  return apiFetch("/profile", { method: "PUT", body: changes });
}