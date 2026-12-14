import { apiFetch } from "../../shared/api.js";

export const devicesService = {
  get: (id) => apiFetch(`/devices/${encodeURIComponent(id)}`),
  previewPairing: (code) => apiFetch("/devices/pairing/preview", { method: "POST", body: { code } }),
  claim: (code, name) => apiFetch("/devices", { method: "POST", body: { code, name } }),
  patch: (id, changes) =>
    apiFetch(`/devices/${encodeURIComponent(id)}`, { method: "PATCH", body: changes }),
  setRelay: (id, state) =>
    apiFetch(`/devices/${encodeURIComponent(id)}/relay`, { method: "PUT", body: { state } }),
  remove: (id) => apiFetch(`/devices/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
