import { config } from "../../config/config.js";
import { messageFor } from "../../shared/errors.util.js";
import { requireLogin } from "../../shared/guard.js";
import {
  formatBRL,
  formatKwh,
  formatWatts,
  timeAgo,
} from "../../shared/format.util.js";
import { ALERT_LABELS, EQUIPMENT_LABELS } from "../../shared/labels.util.js";
import { bindThemeToggle } from "../../shared/theme.util.js";
import {
  el,
  setBusy,
  setFieldError,
  showMessage,
  showToast,
} from "../../shared/ui.util.js";
import { signOutUser } from "../auth/auth.service.js";
import { devicesService } from "../devices/devices.service.js";
import { initPushToggle } from "../push/push.toggle.js";
import { fetchDashboard } from "./dashboard.service.js";

const CODE_PATTERN = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/;

const els = {
  total: document.querySelector("#summary-total"),
  online: document.querySelector("#summary-online"),
  alerts: document.querySelector("#summary-alerts"),
  totalKwh: document.querySelector("#total-kwh"),
  totalCost: document.querySelector("#total-cost"),
  totalProjection: document.querySelector("#total-projection"),
  totalFree: document.querySelector("#total-free"),
  totalTariff: document.querySelector("#total-tariff"),
  totalBenefit: document.querySelector("#total-benefit"),
  status: document.querySelector("#dashboard-status"),
  list: document.querySelector("#device-list"),
  empty: document.querySelector("#empty-state"),
  openClaim: document.querySelector("#open-claim"),
  claimDialog: document.querySelector("#claim-dialog"),
  claimForm: document.querySelector("#claim-form"),
  codeInput: document.querySelector("#claim-code"),
  nameInput: document.querySelector("#claim-name"),
  codeError: document.querySelector("#claim-code-error"),
  nameHint: document.querySelector("#claim-name-hint"),
  nameError: document.querySelector("#claim-name-error"),
  claimError: document.querySelector("#claim-error"),
  claimCancel: document.querySelector("#claim-cancel"),
  claimSubmit: document.querySelector("#claim-submit"),
  logout: document.querySelector("#logout"),
  pushButton: document.querySelector("#push-toggle"),
  themeButton: document.querySelector("#theme-toggle"),
};

let timer = null;
let previewToken = 0;

function stat(label, value) {
  const wrap = el("div", "device-card__stat");

  wrap.append(el("dt", "", label), el("dd", "numeric", value));

  return wrap;
}

function deviceCard(device) {
  const item = el("li");
  const link = el("a", "device-card");

  link.href = `device.html?id=${encodeURIComponent(device.id)}`;

  const head = el("div", "device-card__head");

  head.append(
    el("h3", "device-card__name", device.name),
    el(
      "span",
      device.online ? "badge badge--online" : "badge badge--offline",
      device.online ? "Online" : "Offline",
    ),
  );

  const stats = el("dl", "device-card__stats");

  stats.append(
    stat("Potência", formatWatts(device.powerW)),
    stat("Hoje", formatKwh(device.energy.todayWh / 1000)),
    stat("Mês", formatBRL(device.cost.monthBRL)),
  );

  const chips = el("div", "chips");

  chips.append(
    ...device.alerts.map((rule) =>
      el("span", "chip chip--alert", ALERT_LABELS[rule]),
    ),
  );

  link.append(
    head,
    el(
      "p",
      `equipment-status equipment-status--${device.equipment}`,
      EQUIPMENT_LABELS[device.equipment],
    ),
    stats,
    chips,
    el(
      "p",
      "device-card__footer",
      device.online
        ? "Atualizado agora"
        : `Visto ${timeAgo(device.lastSeenAt)}`,
    ),
  );
  item.append(link);

  return item;
}

function renderSummary(devices) {
  const online = devices.filter((device) => device.online).length;
  const alerts = devices.reduce((sum, device) => sum + device.alerts.length, 0);

  els.total.textContent = devices.length;
  els.online.textContent = online;
  els.alerts.textContent = alerts;
}

function renderTotal({ total, benefit, tariffBRL }) {
  if (!total || !benefit) return;

  els.totalKwh.textContent = formatKwh(total.monthKwh);
  els.totalCost.textContent = formatBRL(total.monthBRL);
  els.totalProjection.textContent =
    total.projectedBRL === null
      ? "Sem dados suficientes"
      : formatBRL(total.projectedBRL);
  els.totalFree.textContent = benefit.active
    ? formatKwh(benefit.appliedKwh)
    : "Não se aplica";
  els.totalTariff.textContent = `Tarifa de ${formatBRL(tariffBRL)} por kWh`;
  els.totalBenefit.hidden = !benefit.active;
}

function renderDevices(devices) {
  els.list.replaceChildren(...devices.map(deviceCard));
  els.empty.hidden = devices.length > 0;
}

async function load() {
  try {
    const data = await fetchDashboard();

    renderTotal(data);
    renderSummary(data.devices);
    renderDevices(data.devices);
    showMessage(els.status, "");
  } catch (error) {
    showMessage(els.status, messageFor(error));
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

function claimMessage(error) {
  if (error.code === "pairing_not_found") {
    return "Código inválido ou expirado. Gere um novo no aparelho.";
  }

  if (error.code === "already_claimed") return "Este aparelho já tem dono.";

  if (error.code === "validation_error")
    return "Revise o código e o nome do aparelho.";

  return messageFor(error);
}

function unlockName() {
  els.nameInput.readOnly = false;
}

function lockName(name) {
  els.nameInput.value = name;
  els.nameInput.readOnly = true;
}

function resetPreview() {
  previewToken += 1;

  if (els.nameInput.readOnly) els.nameInput.value = "";

  unlockName();
  showMessage(els.nameHint, "");
}

async function previewCode(code) {
  const token = ++previewToken;

  try {
    const { name } = await devicesService.previewPairing(code);

    if (token !== previewToken) return;

    if (name) {
      lockName(name);
      showMessage(
        els.nameHint,
        `Este aparelho já se chama "${name}". Esse nome é mantido ao vincular.`,
      );
    } else {
      unlockName();
      showMessage(els.nameHint, "Este aparelho ainda não tem nome. Dê um nome para ele.");
    }
  } catch (error) {
    if (token !== previewToken) return;

    setFieldError(els.codeInput, els.codeError, claimMessage(error));
    showMessage(els.nameHint, "");
  }
}

function validateClaim() {
  const code = els.codeInput.value;
  const locked = els.nameInput.readOnly;
  const name = els.nameInput.value.trim();
  const codeMessage = !code
    ? "Digite o código de 8 caracteres."
    : !CODE_PATTERN.test(code)
      ? "O código tem 8 letras ou números, sem 0, O, 1 ou I."
      : "";
  const nameMessage = locked
    ? ""
    : !name
      ? "Dê um nome para o aparelho."
      : name.length > 40
        ? "Use no máximo 40 caracteres."
        : "";

  setFieldError(els.codeInput, els.codeError, codeMessage);
  setFieldError(els.nameInput, els.nameError, nameMessage);

  return !codeMessage && !nameMessage
    ? { code, name: locked ? undefined : name }
    : null;
}

function openClaim() {
  els.claimForm.reset();
  resetPreview();
  setFieldError(els.codeInput, els.codeError, "");
  setFieldError(els.nameInput, els.nameError, "");
  showMessage(els.claimError, "");
  els.claimDialog.showModal();
  els.codeInput.focus();
}

els.openClaim.addEventListener("click", openClaim);

els.codeInput.addEventListener("input", () => {
  els.codeInput.value = els.codeInput.value.toUpperCase().replace(/\s/g, "");
  setFieldError(els.codeInput, els.codeError, "");
  resetPreview();

  if (CODE_PATTERN.test(els.codeInput.value)) previewCode(els.codeInput.value);
});

els.nameInput.addEventListener("input", () =>
  setFieldError(els.nameInput, els.nameError, ""),
);

els.claimCancel.addEventListener("click", () => els.claimDialog.close());

els.claimForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage(els.claimError, "");

  const input = validateClaim();

  if (!input) return;

  setBusy(els.claimSubmit, true, "Vinculando...");

  try {
    await devicesService.claim(input.code, input.name);
    els.claimDialog.close();
    showToast("Aparelho vinculado.");
    await load();
  } catch (error) {
    showMessage(els.claimError, claimMessage(error));
  } finally {
    setBusy(els.claimSubmit, false);
  }
});

els.logout.addEventListener("click", () => {
  clearInterval(timer);
  signOutUser();
});

bindThemeToggle(els.themeButton);

requireLogin(async () => {
  await load();
  startPolling();
  initPushToggle(els.pushButton, showToast);
});