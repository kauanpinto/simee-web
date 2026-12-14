import { config } from "../config/config.js";
import { auth } from "../libs/firebase.js";
import { signOutUser } from "../features/auth/auth.service.js";

export function apiError(status, code, fields = null) {
  const error = new Error(code);

  error.status = status;
  error.code = code;
  error.fields = fields;

  return error;
}

export async function apiFetch(path, { method = "GET", body } = {}) {
  const user = auth.currentUser;

  if (!user) throw apiError(401, "unauthorized");

  const token = await user.getIdToken();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  let response;

  try {
    response = await fetch(`${config.apiBaseUrl}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body !== undefined && { "Content-Type": "application/json" }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw apiError(0, "network_error");
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 401) {
    await signOutUser();
    throw apiError(401, "unauthorized");
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw apiError(response.status, data.error ?? "error", data.fields ?? null);
  }

  return data;
}
