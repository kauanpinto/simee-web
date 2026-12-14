const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const kwh = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
const watts = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

export function formatBRL(value) {
  return brl.format(value);
}

export function formatKwh(value) {
  return `${kwh.format(value)} kWh`;
}

export function formatWatts(value) {
  return `${watts.format(value)} W`;
}

export function timeAgo(timestamp, now = Date.now()) {
  if (!timestamp) return "sem contato";

  const minutes = Math.round((now - timestamp) / 60_000);

  if (minutes < 1) return "agora";
  if (minutes < 60) return `há ${minutes} min`;

  const hours = Math.round(minutes / 60);

  if (hours < 48) return `há ${hours} h`;

  return `há ${Math.round(hours / 24)} dias`;
}
