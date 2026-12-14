import { disablePush, enablePush, isPushAvailable, listenForeground } from "./push.service.js";

const STORAGE_KEY = "simee.push";

const PUSH_MESSAGES = {
  denied: "Permita as notificações no navegador para ativar os alertas.",
  "token-unavailable": "Não foi possível ativar os alertas neste navegador.",
  network_error: "Sem conexão com o servidor.",
};

function render(button, active) {
  button.setAttribute("aria-pressed", String(active));
  button.title = active ? "Desativar alertas" : "Ativar alertas";
  button.querySelector("i").className = active ? "fa-solid fa-bell" : "fa-solid fa-bell-slash";
}

function readState() {
  try {
    return Notification.permission === "granted" && localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return Notification.permission === "granted";
  }
}

function writeState(active) {
  try {
    if (active) localStorage.setItem(STORAGE_KEY, "1");
    else localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

export async function initPushToggle(button, notify) {
  if (!(await isPushAvailable().catch(() => false))) return;

  button.hidden = false;

  let active = readState();

  render(button, active);

  if (active) listenForeground((body) => notify(body));

  button.addEventListener("click", async () => {
    button.disabled = true;

    try {
      if (active) {
        await disablePush();
        writeState(false);
        active = false;
      } else {
        await enablePush();
        writeState(true);
        listenForeground((body) => notify(body));
        active = true;
      }

      render(button, active);
    } catch (error) {
      notify(PUSH_MESSAGES[error.message] ?? PUSH_MESSAGES[error.code] ?? "Não foi possível alterar os alertas.");
    } finally {
      button.disabled = false;
    }
  });
}

