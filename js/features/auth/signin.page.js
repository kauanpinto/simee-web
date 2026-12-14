import { redirectIfLogged } from "../../shared/guard.js";
import {
  bindPasswordToggle,
  setBusy,
  setFieldError,
  showMessage,
} from "../../shared/ui.util.js";
import { signIn } from "./auth.service.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LOGIN_MESSAGES = {
  "auth/invalid-credential": "E-mail ou senha incorretos.",
  "auth/wrong-password": "E-mail ou senha incorretos.",
  "auth/user-not-found": "E-mail ou senha incorretos.",
  "auth/invalid-email": "Esse e-mail não parece válido.",
  "auth/too-many-requests": "Muitas tentativas. Aguarde alguns minutos.",
  "auth/network-request-failed": "Sem conexão. Verifique sua internet.",
};

const form = document.querySelector("#signin-form");
const emailInput = document.querySelector("#signin-email");
const passwordInput = document.querySelector("#signin-password");
const emailError = document.querySelector("#signin-email-error");
const passwordError = document.querySelector("#signin-password-error");
const formError = document.querySelector("#signin-error");
const submitButton = document.querySelector("#signin-submit");
const passwordToggle = document.querySelector("#signin-password-toggle");

redirectIfLogged("dashboard.html");

function validate() {
  const email = emailInput.value.trim();
  const emailMessage = !email
    ? "Informe seu e-mail."
    : !EMAIL_PATTERN.test(email)
      ? "Esse e-mail não parece válido. Ex.: nome@exemplo.com"
      : "";
  const passwordMessage = passwordInput.value ? "" : "Informe sua senha.";

  setFieldError(emailInput, emailError, emailMessage);
  setFieldError(passwordInput, passwordError, passwordMessage);

  return !emailMessage && !passwordMessage;
}

emailInput.addEventListener("input", () =>
  setFieldError(emailInput, emailError, ""),
);
passwordInput.addEventListener("input", () =>
  setFieldError(passwordInput, passwordError, ""),
);
bindPasswordToggle(passwordToggle, passwordInput);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage(formError, "");

  if (!validate()) return;

  setBusy(submitButton, true, "Entrando...");

  try {
    await signIn(emailInput.value.trim(), passwordInput.value);
    window.location.replace("dashboard.html");
  } catch (error) {
    showMessage(
      formError,
      LOGIN_MESSAGES[error.code] ?? "Não foi possível entrar. Tente novamente.",
    );
    setBusy(submitButton, false);
  }
});
