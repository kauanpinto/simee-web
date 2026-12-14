const THEME_KEY = "simee-theme";

function applySavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    const dark = saved
      ? saved === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches;

    document.documentElement.classList.toggle("dark", dark);
  } catch {}
}

function renderFooter() {
  const footer = document.getElementById("app-footer");
  if (!footer) return;

  const year = new Date().getFullYear();
  const lines = [
    "S.I.M.E.E. · Sistema Inteligente de Monitoramento de Equipamentos Elétricos",
    "Plataforma de monitoramento de energia e ambiente baseada em Internet das Coisas (IoT).",
    `© ${year} S.I.M.E.E. · Todos os direitos reservados`,
  ];

  const paragraphs = lines.map((text) => {
    const p = document.createElement("p");
    p.textContent = text;

    return p;
  });

  footer.replaceChildren(...paragraphs);
}

applySavedTheme();
renderFooter();