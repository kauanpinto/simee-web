import {
  deleteToken,
  getMessaging,
  getToken,
  isSupported,
  onMessage,
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-messaging.js";
import { config } from "../../config/config.js";
import { app } from "../../libs/firebase.js";
import { apiFetch } from "../../shared/api.js";

async function getRegistration() {
  return navigator.serviceWorker.register("./firebase-messaging-sw.js");
}

export async function isPushAvailable() {
  return (
    "Notification" in window &&
    "serviceWorker" in navigator &&
    (await isSupported())
  );
}

export async function enablePush() {
  const permission = await Notification.requestPermission();

  if (permission !== "granted") throw new Error("denied");

  const registration = await getRegistration();
  const messaging = getMessaging(app);
  const token = await getToken(messaging, {
    vapidKey: config.vapidKey,
    serviceWorkerRegistration: registration,
  });

  if (!token) throw new Error("token-unavailable");

  await apiFetch("/me/push-tokens", { method: "PUT", body: { token } });
}

export async function disablePush() {
  const registration = await getRegistration();
  const messaging = getMessaging(app);
  const token = await getToken(messaging, {
    vapidKey: config.vapidKey,
    serviceWorkerRegistration: registration,
  });

  if (token) {
    await apiFetch("/me/push-tokens", { method: "DELETE", body: { token } });
  }

  await deleteToken(messaging);
}

export function listenForeground(onNotice) {
  const messaging = getMessaging(app);

  onMessage(messaging, (payload) =>
    onNotice(payload.notification?.body ?? "Novo alerta"),
  );
}
