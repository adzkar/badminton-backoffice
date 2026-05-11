import { pad } from "@/utils/date";

export function buildHours(): string[] {
  return Array.from({ length: 24 }, (_, i) => pad(i));
}

export function buildMinutes(step: number): string[] {
  const result: string[] = [];
  for (let m = 0; m < 60; m += step) result.push(pad(m));
  return result;
}

export function extractTime(date: Date | null): { hh: string; mm: string } | null {
  if (!date) return null;
  return { hh: pad(date.getHours()), mm: pad(date.getMinutes()) };
}

export function formatDateTimeDisplay(date: Date | null): string {
  if (!date) return "";
  const datePart = new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  return `${datePart}, ${hh}:${mm}`;
}
