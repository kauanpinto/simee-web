export function el(tag, className, text) {
  const node = document.createElement(tag);

  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;

  return node;
}

export function setBusy(button, busy, label) {
  button.disabled = busy;

  const span = button.querySelector(".button__label");

  if (!span) return;

  if (busy) {
    span.dataset.idle = span.textContent;
    if (label) span.textContent = label;
  } else if (span.dataset.idle !== undefined) {
    span.textContent = span.dataset.idle;
  }
}

export function showMessage(element, message) {
  const target = element.classList.contains("notice") ? element.querySelector(".notice__text") : element;

  target.textContent = message;
  element.hidden = !message;
}

export function setFieldError(input, errorElement, message) {
  showMessage(errorElement, message);
  input.setAttribute("aria-invalid", String(Boolean(message)));
}

export function bindPasswordToggle(button, input) {
  button.addEventListener("click", () => {
    const reveal = input.type === "password";

    input.type = reveal ? "text" : "password";
    button.setAttribute("aria-pressed", String(reveal));
    button.setAttribute("aria-label", reveal ? "Ocultar senha" : "Mostrar senha");
    button.querySelector("i").className = reveal ? "fa-solid fa-eye-slash" : "fa-solid fa-eye";
  });
}

export function showToast(message) {
  const toast = document.querySelector("#toast");

  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.hidden = true;
  }, 3000);
}
