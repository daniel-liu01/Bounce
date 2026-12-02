export const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"] as const;

export function monthCells(year: number, month: number) {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - lead);
  return Array.from({ length: 42 }, (_, index) => {
    return new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
  });
}

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isBeforeDay(date: Date, than: Date) {
  return startOfDay(date).getTime() < startOfDay(than).getTime();
}
