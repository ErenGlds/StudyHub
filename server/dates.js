const DAY_MS = 24 * 60 * 60 * 1000;

export function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00Z`);
  return new Date(date.getTime() + days * DAY_MS).toISOString().slice(0, 10);
}

export function weekRange(dateString) {
  const date = new Date(`${dateString}T00:00:00Z`);
  const offset = (date.getUTCDay() + 6) % 7;
  const start = addDays(dateString, -offset);
  return { start, end: addDays(start, 6) };
}
