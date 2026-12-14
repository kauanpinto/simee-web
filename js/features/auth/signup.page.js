import { redirectIfLogged } from "../../shared/guard.js";
import {
  bindPasswordToggle,
  setBusy,
  setFieldError,
  showMessage,
} from "../../shared/ui.util.js";
import { signUp } from "./auth.service.js";
import { saveProfile } from "../profile/profile.service.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

const SIGNUP_MESSAGES = {
  "auth/email-already-in-use":
    "Já existe uma conta com este e-mail. Tente entrar.",
  "auth/invalid-email": "Esse e-mail não parece válido.",
  "auth/weak-password": "A senha é fraca. Use pelo menos 8 caracteres.",
  "auth/operation-not-allowed":
    "O cadastro por e-mail está desativado. Fale com o administrador.",
  "auth/too-many-requests": "Muitas tentativas. Aguarde alguns minutos.",
  "auth/network-request-failed": "Sem conexão. Verifique sua internet.",
};

const form = document.querySelector("#signup-form");
const nameInput = document.querySelector("#signup-name");
const emailInput = document.querySelector("#signup-email");
const passwordInput = document.querySelector("#signup-password");
const confirmInput = document.querySelector("#signup-confirm");
const nameError = document.querySelector("#signup-name-error");
const emailError = document.querySelector("#signup-email-error");
const passwordError = document.querySelector("#signup-password-error");
const confirmError = document.querySelector("#signup-confirm-error");
const formError = document.querySelector("#signup-error");
const submitButton = document.querySelector("#signup-submit");

redirectIfLogged("dashboard.html");

function validate() {
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirm = confirmInput.value;

  const nameMessage = name ? "" : "Informe seu nome.";
  const emailMessage = !email
    ? "Informe seu e-mail."
    : !EMAIL_PATTERN.test(email)
      ? "Esse e-mail não parece válido. Ex.: nome@exemplo.com"
      : "";
  const passwordMessage =
    password.length < MIN_PASSWORD_LENGTH
      ? "A senha precisa ter pelo menos 8 caracteres."
      : "";
  const confirmMessage = confirm !== password ? "As senhas não coincidem." : "";

  setFieldError(nameInput, nameError, nameMessage);
  setFieldError(emailInput, emailError, emailMessage);
  setFieldError(passwordInput, passwordError, passwordMessage);
  setFieldError(confirmInput, confirmError, confirmMessage);

  return !nameMessage && !emailMessage && !passwordMessage && !confirmMessage
    ? { name, email, password }
    : null;
}

for (const [input, error] of [
  [nameInput, nameError],
  [emailInput, emailError],
  [passwordInput, passwordError],
  [confirmInput, confirmError],
]) {
  input.addEventListener("input", () => setFieldError(input, error, ""));
}

bindPasswordToggle(
  document.querySelector("#signup-password-toggle"),
  passwordInput,
);
bindPasswordToggle(
  document.querySelector("#signup-confirm-toggle"),
  confirmInput,
);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage(formError, "");

  const input = validate();

  if (!input) return;

  const benefit =
    document.querySelector('input[name="benefit"]:checked')?.value === "yes";

  setBusy(submitButton, true, "Criando conta...");

  try {
    await signUp(input.name, input.email, input.password);
    await saveProfile({ benefit }).catch(() => {});
    window.location.replace("dashboard.html");
  } catch (error) {
    showMessage(
      formError,
      SIGNUP_MESSAGES[error.code] ??
        "Não foi possível criar a conta. Tente novamente.",
    );
    setBusy(submitButton, false);
  }
});
