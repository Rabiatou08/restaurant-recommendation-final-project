export type OpeningStatus = {
  openNow: boolean | null;
  confidence: "high" | "unknown";
  reason: string;
};

const dayCodes = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

function abidjanClock(at: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Abidjan", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(at);
  const weekday = parts.find(part => part.type === "weekday")?.value.slice(0, 2) || "Mo";
  const hour = Number(parts.find(part => part.type === "hour")?.value || 0);
  const minute = Number(parts.find(part => part.type === "minute")?.value || 0);
  return { day: Math.max(0, dayCodes.indexOf(weekday)), minutes: hour * 60 + minute };
}

function expandDays(spec: string): Set<number> {
  const result = new Set<number>();
  for (const token of spec.replace(/\s/g, "").split(",")) {
    if (token === "PH" || !token) continue;
    const [startCode, endCode] = token.split("-");
    const start = dayCodes.indexOf(startCode);
    const end = endCode ? dayCodes.indexOf(endCode) : start;
    if (start < 0 || end < 0) continue;
    let cursor = start;
    result.add(cursor);
    while (cursor !== end) { cursor = (cursor + 1) % 7; result.add(cursor); }
  }
  return result;
}

function minutes(value: string): number {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

export function evaluateOpeningHours(raw: unknown, at = new Date()): OpeningStatus {
  if (typeof raw !== "string" || !raw.trim()) return { openNow: null, confidence: "unknown", reason: "Horaires inconnus" };
  const value = raw.trim();
  if (value === "24/7" || value === "0/7") return { openNow: true, confidence: "high", reason: "Ouvert 24 h/24 selon les horaires publiés" };

  const { day, minutes: now } = abidjanClock(at);
  const schedules: Array<{ days: Set<number>; start: number; end: number }> = [];
  const clausePattern = /((?:Mo|Tu|We|Th|Fr|Sa|Su|PH)(?:\s*[-,]\s*(?:Mo|Tu|We|Th|Fr|Sa|Su|PH))*)\s+((?:[0-2]\d:[0-5]\d-[0-2]\d:[0-5]\d)(?:\s*[,;]\s*[0-2]\d:[0-5]\d-[0-2]\d:[0-5]\d)*)/g;
  for (const match of value.matchAll(clausePattern)) {
    const days = expandDays(match[1]);
    for (const range of match[2].split(/\s*[,;]\s*/)) {
      const [start, end] = range.split("-");
      schedules.push({ days, start: minutes(start), end: minutes(end) });
    }
  }

  if (schedules.length === 0 && /^([0-2]\d:[0-5]\d-[0-2]\d:[0-5]\d)([;,][0-2]\d:[0-5]\d-[0-2]\d:[0-5]\d)*$/.test(value)) {
    const everyDay = new Set([0, 1, 2, 3, 4, 5, 6]);
    for (const range of value.split(/[;,]/)) {
      const [start, end] = range.split("-");
      schedules.push({ days: everyDay, start: minutes(start), end: minutes(end) });
    }
  }
  if (schedules.length === 0) return { openNow: null, confidence: "unknown", reason: "Format d’horaires à confirmer" };

  const previousDay = (day + 6) % 7;
  const open = schedules.some(schedule => {
    if (schedule.start === schedule.end && schedule.days.has(day)) return true;
    if (schedule.end > schedule.start) return schedule.days.has(day) && now >= schedule.start && now < schedule.end;
    return (schedule.days.has(day) && now >= schedule.start) || (schedule.days.has(previousDay) && now < schedule.end);
  });
  return {
    openNow: open,
    confidence: "high",
    reason: open ? "Ouvert selon les horaires publiés" : "Fermé selon les horaires publiés",
  };
}
