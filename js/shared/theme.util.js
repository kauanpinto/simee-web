const STORAGE_KEY = "simee-theme";

const isDark = () => document.documentElement.classList.contains("dark");

function paint(button) {
  const dark = isDark();

  button.setAttribute("aria-pressed", String(dark));
  button.title = dark ? "Usar tema claro" : "Usar tema escuro";
  button.querySelector("i").className = dark ? "fa-solid fa-sun" : "fa-solid fa-moon";
  button.querySelector(".visually-hidden").textContent = dark ? "Tema claro" : "Tema escuro";
}

export function bindThemeToggle(button) {
  if (!button) return;

  paint(button);

  button.addEventListener("click", () => {
    const dark = !isDark();

    document.documentElement.classList.toggle("dark", dark);

    try {
      localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light");
    } catch {}

    paint(button);
  });
}