export const money = (paise) => {
  const value = Number(paise);
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 }).format(value / 100);
};

export const dateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
  }).format(date);
};

export const dateInputIST = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const p = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
};

// datetime-local values are interpreted as IST explicitly, independent of the PC timezone.
export const toISOStringFromIST = (value) => value ? new Date(`${value}:00+05:30`).toISOString() : "";
export const discountLabel = (type, value) => type === "Percentage" ? `${value}%` : money(Math.round(Number(value) * 100));
export const pageCount = (total, pageSize) => Math.max(1, Math.ceil((Number(total) || 0) / (Number(pageSize) || 20)));
export const safeText = (value) => value === null || value === undefined || value === "" ? "—" : String(value);
