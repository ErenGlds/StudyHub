function pad(value) {
  return String(value).padStart(2, "0");
}

function parts(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return { year, month, day };
}

export function toDateString(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayString() {
  return toDateString(new Date());
}

export function addDays(dateString, days) {
  const { year, month, day } = parts(dateString);
  return toDateString(new Date(year, month - 1, day + days));
}

export function weekdayLabel(dateString) {
  const { year, month, day } = parts(dateString);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "short",
  });
}

export function isMonthString(value) {
  return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export function currentMonth() {
  return todayString().slice(0, 7);
}

export function shiftMonth(month, delta) {
  const [year, number] = month.split("-").map(Number);
  const date = new Date(year, number - 1 + delta, 1);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

export function monthRange(month) {
  const [year, number] = month.split("-").map(Number);
  const lastDay = new Date(year, number, 0).getDate();
  return { from: `${month}-01`, to: `${month}-${pad(lastDay)}` };
}

export function monthLabel(month) {
  const [year, number] = month.split("-").map(Number);
  return new Date(year, number - 1, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export function calendarCells(month) {
  const [year, number] = month.split("-").map(Number);
  const leading = (new Date(year, number - 1, 1).getDay() + 6) % 7;
  const total = new Date(year, number, 0).getDate();
  const cells = Array.from({ length: leading }, () => null);
  for (let day = 1; day <= total; day += 1) {
    cells.push(`${month}-${pad(day)}`);
  }
  return cells;
}
