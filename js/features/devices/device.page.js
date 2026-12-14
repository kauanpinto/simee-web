import { config } from "../../config/config.js";
import { messageFor } from "../../shared/errors.util.js";
import { requireLogin } from "../../shared/guard.js";
import {
  formatBRL,
  formatKwh,
  formatWatts,
  timeAgo,
} from "../../shared/format.util.js";
import {
  ALERT_LABELS,
  EQUIPMENT_LABELS,
  FIELD_LABELS,
  LIGHT_THRESHOLD,
} from "../../shared/labels.util.js";
import { bindThemeToggle } from "../../shared/theme.util.js";
import { el, setBusy, showMessage, showToast } from "../../shared/ui.util.js";
import { fetchDashboard } from "../dashboard/dashboard.service.js";
import { initPushToggle } from "../push/push.toggle.js";
import { devicesService } from "./devices.service.js";

const id = new URLSearchParams(window.location.search).get("id");

const els = {
  title: document.querySelector("#device-title"),
  online: document.querySelector("#device-online"),
  error: document.querySelector("#device-error"),
  relayButton: document.querySelector("#relay-btn"),
  relayStatus: document.querySelector("#relay-status"),
  relayHint: document.querySelector("#relay-hint"),
  statEquipment: document.querySelector("#stat-equipment"),
  statPresence: document.querySelector("#stat-presence"),
  statLight: document.querySelector("#stat-light"),
  statPower: document.querySelector("#stat-power"),
  todayKwh: document.querySelector("#today-kwh"),
  chart: document.querySelector("#hourly-chart"),
  monthKwh: document.querySelector("#month-kwh"),
  monthCost: document.querySelector("#month-cost"),
  projection: document.querySelector("#month-projection"),
  alertList: document.querySelector("#alert-list"),
  noAlerts: document.querySelector("#no-alerts"),
  openSettings: document.querySelector("#open-settings"),
  openDelete: document.querySelector("#open-delete"),
  settingsDialog: document.querySelector("#settings-dialog"),
  settingsForm: document.querySelector("#settings-form"),
  setName: document.querySelector("#set-name"),
  modeRadios: document.querySelectorAll('input[name="mode"]'),
  windowFields: document.querySelector("#window-fields"),
  setStart: document.querySelector("#set-start"),
  setEnd: document.querySelector("#set-end"),
  alertAbsence: document.querySelector("#alert-absence"),
  alertDark: document.querySelector("#alert-dark"),
  alertOutside: document.querySelector("#alert-outside"),
  alertHigh: document.querySelector("#alert-high"),
  setGrace: document.querySelector("#set-grace"),
  setReminder: document.querySelector("#set-reminder"),
  setHigh: document.querySelector("#set-high"),
  settingsError: document.querySelector("#settings-error"),
  settingsCancel: document.querySelector("#settings-cancel"),
  settingsSave: document.querySelector("#settings-save"),
  confirmDialog: document.querySelector("#confirm-dialog"),
  confirmText: document.querySelector("#confirm-text"),
  confirmOk: document.querySelector("#confirm-ok"),
  pushButton: document.querySelector("#push-toggle"),
  themeButton: document.querySelector("#theme-toggle"),
};

let info = null;
let timer = null;

function renderRelay(device) {
  const confirmed = device.relay.confirmed;

  els.relayButton.setAttribute("aria-pressed", String(confirmed));
  els.relayButton.dataset.next = String(!device.relay.desired);
  els.relayButton.querySelector(".button__label").textContent = device.relay
    .desired
    ? "Desligar"
    : "Ligar";
  els.relayStatus.textContent = device.relay.pending
    ? "Aguardando o aparelho confirmar…"
    : confirmed
      ? "Ligado"
      : "Desligado";
  showMessage(
    els.relayHint,
    device.online
      ? ""
      : "Aparelho offline: o comando será aplicado quando ele voltar.",
  );
}

function renderChart(hours) {
  const max = Math.max(1, ...hours);

  els.chart.replaceChildren(
    ...hours.map((wh, hour) => {
      const bar = el("div", "energy-chart__bar");

      bar.style.height = `${(wh / max) * 100}%`;
      bar.title = `${String(hour).padStart(2, "0")}h: ${Math.round(wh)} Wh`;

      return bar;
    }),
  );
}

function renderAlerts(alerts) {
  els.alertList.replaceChildren(
    ...alerts.map((rule) => el("li", "alert-list__item", ALERT_LABELS[rule])),
  );
  els.alertList.hidden = alerts.length === 0;
  els.noAlerts.hidden = alerts.length > 0;
}

function render(device) {
  els.title.textContent = info?.name ?? device.name;
  els.online.textContent = device.online
    ? "Online"
    : `Offline · ${timeAgo(device.lastSeenAt)}`;
  els.online.className = device.online
    ? "badge badge--online"
    : "badge badge--offline";

  renderRelay(device);

  els.statEquipment.textContent = EQUIPMENT_LABELS[device.equipment];
  els.statPresence.textContent =
    device.presence === null
      ? "Sem dados"
      : device.presence
        ? "Detectada"
        : "Sem presença";
  els.statLight.textContent =
    device.lightRaw === null
      ? "Sem dados"
      : device.lightRaw <= LIGHT_THRESHOLD
        ? "Escuro"
        : "Claro";
  els.statPower.textContent = device.currentValid
    ? formatWatts(device.powerW)
    : "Sem leitura";

  els.todayKwh.textContent = formatKwh(device.energy.todayWh / 1000);
  renderChart(device.energy.hourlyWh);

  els.monthKwh.textContent = formatKwh(device.energy.monthKwh);
  els.monthCost.textContent = formatBRL(device.cost.monthBRL);
  els.projection.textContent =
    device.cost.projectedBRL === null
      ? "Sem dados suficientes"
      : formatBRL(device.cost.projectedBRL);

  renderAlerts(device.alerts);
}

async function load() {
  try {
    const data = await fetchDashboard();
    const device = data.devices.find((item) => item.id === id);

    if (!device) {
      showMessage(els.error, "Aparelho não encontrado.");
      clearInterval(timer);
      return;
    }

    showMessage(els.error, "");
    render(device);
  } catch (error) {
    showMessage(els.error, messageFor(error));
  }
}

function startPolling() {
  timer = setInterval(() => {
    if (document.visibilityState === "visible") load();
  }, config.refreshMs);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") load();
  });
}

els.relayButton.addEventListener("click", async () => {
  setBusy(els.relayButton, true, "Enviando...");

  try {
    await devicesService.setRelay(id, els.relayButton.dataset.next === "true");
    showToast("Comando enviado.");
  } catch (error) {
    showToast(messageFor(error));
  } finally {
    setBusy(els.relayButton, false);
  }

  await load();
});

function syncScheduleFields() {
  const mode = [...els.modeRadios].find((radio) => radio.checked)?.value;
  const always = mode === "always";

  els.windowFields.hidden = always;
  els.alertAbsence.disabled = always;
  els.alertAbsence.closest("label").hidden = always;
  els.alertDark.disabled = always;
  els.alertDark.closest("label").hidden = always;
  els.alertOutside.disabled = always;
  els.alertOutside.closest("label").hidden = always;
  els.setGrace.closest(".form-field").hidden = always;

  if (always) {
    els.alertAbsence.checked = false;
    els.alertDark.checked = false;
    els.alertOutside.checked = false;
  }
}

function openSettings() {
  const settings = info.settings;

  els.setName.value = info.name;
  els.modeRadios.forEach((radio) => {
    radio.checked = radio.value === settings.schedule.mode;
  });
  els.setStart.value = settings.schedule.start ?? "22:00";
  els.setEnd.value = settings.schedule.end ?? "06:00";
  els.alertAbsence.checked = settings.alerts.absence;
  els.alertDark.checked = settings.alerts.dark;
  els.alertOutside.checked = settings.alerts.outsideSchedule;
  els.alertHigh.checked = settings.alerts.highUsage;
  els.setGrace.value = settings.graceMinutes;
  els.setReminder.value = settings.reminderMinutes;
  els.setHigh.value = settings.highUsageKwhDay;

  syncScheduleFields();
  showMessage(els.settingsError, "");
  els.settingsDialog.showModal();
}

function readSettings() {
  const mode =
    [...els.modeRadios].find((radio) => radio.checked)?.value ?? "window";
  const name = els.setName.value.trim();
  const start = els.setStart.value;
  const end = els.setEnd.value;

  if (!name) return { error: "Informe um nome para o aparelho." };

  if (mode === "window" && (!start || !end || start === end)) {
    return {
      error: "Informe início e fim diferentes para o horário de funcionamento.",
    };
  }

  const numbers = [
    els.setGrace.value,
    els.setReminder.value,
    els.setHigh.value,
  ].map(Number);

  if (numbers.some((value) => !Number.isFinite(value) || value <= 0)) {
    return {
      error:
        "Preencha tolerância, lembrete e limite com números maiores que zero.",
    };
  }

  return {
    payload: {
      name,
      schedule: mode === "always" ? { mode } : { mode, start, end },
      alerts: {
        absence: mode === "window" && els.alertAbsence.checked,
        dark: mode === "window" && els.alertDark.checked,
        outsideSchedule: mode === "window" && els.alertOutside.checked,
        highUsage: els.alertHigh.checked,
      },
      graceMinutes: numbers[0],
      reminderMinutes: numbers[1],
      highUsageKwhDay: numbers[2],
    },
  };
}

function settingsMessage(error) {
  if (error.code === "validation_error" && error.fields) {
    const field = Object.keys(error.fields)[0];
    const label = FIELD_LABELS[field.split(".")[0]];

    return label ? `Revise: ${label}.` : "Revise os campos e tente de novo.";
  }

  return messageFor(error);
}

els.openSettings.addEventListener("click", openSettings);

els.modeRadios.forEach((radio) =>
  radio.addEventListener("change", syncScheduleFields),
);

els.settingsCancel.addEventListener("click", () => els.settingsDialog.close());

els.settingsForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage(els.settingsError, "");

  const result = readSettings();

  if (result.error) {
    showMessage(els.settingsError, result.error);
    return;
  }

  setBusy(els.settingsSave, true, "Salvando...");

  try {
    await devicesService.patch(id, result.payload);
    els.settingsDialog.close();
    info = await devicesService.get(id);
    showToast("Configurações salvas.");
  } catch (error) {
    showMessage(els.settingsError, settingsMessage(error));
  } finally {
    setBusy(els.settingsSave, false);
  }

  await load();
});

function askConfirm(text, label) {
  els.confirmText.textContent = text;
  els.confirmOk.querySelector(".button__label").textContent = label;
  els.confirmDialog.returnValue = "";
  els.confirmDialog.showModal();

  return new Promise((resolve) => {
    els.confirmDialog.addEventListener(
      "close",
      () => resolve(els.confirmDialog.returnValue === "ok"),
      { once: true },
    );
  });
}

els.openDelete.addEventListener("click", async () => {
  const confirmed = await askConfirm(
    `Desvincular "${info.name}"? O nome e as configurações serão mantidos. O histórico de consumo e os alertas serão apagados.`,
    "Desvincular",
  );

  if (!confirmed) return;

  try {
    await devicesService.remove(id);
    window.location.replace("dashboard.html");
  } catch (error) {
    showMessage(els.error, messageFor(error));
  }
});

bindThemeToggle(els.themeButton);

requireLogin(async () => {
  if (!id) {
    showMessage(els.error, "Aparelho não informado.");
    return;
  }

  try {
    info = await devicesService.get(id);
  } catch (error) {
    showMessage(els.error, messageFor(error));
    return;
  }

  await load();
  startPolling();
  initPushToggle(els.pushButton, showToast);
});
