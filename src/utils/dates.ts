import { GroupSettings, LessonWeek, VacationPeriod } from "../types";

export const WEEKDAY_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 1, label: "Maandag" },
  { value: 2, label: "Dinsdag" },
  { value: 3, label: "Woensdag" },
  { value: 4, label: "Donderdag" },
  { value: 5, label: "Vrijdag" },
  { value: 6, label: "Zaterdag" },
  { value: 0, label: "Zondag" },
];

export const WEEKDAY_NAMES = [
  "zondag",
  "maandag",
  "dinsdag",
  "woensdag",
  "donderdag",
  "vrijdag",
  "zaterdag",
];

export function parseUtcDate(dateStr?: string | null): number | null {
  if (!dateStr) return null;
  const parts = String(dateStr).split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

export function addDays(dateStr: string, days: number): string {
  const parts = dateStr.split("-").map(Number);
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + days));
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getWeekdayIndex(dateStr: string): number {
  const ms = parseUtcDate(dateStr);
  return ms === null ? -1 : new Date(ms).getUTCDay();
}

export function isScheduledDay(dateStr: string, weekday = 5): boolean {
  const target = Number.isInteger(Number(weekday)) ? Number(weekday) : 5;
  return getWeekdayIndex(dateStr) === target;
}

export function getIsoWeekNumber(dateStr: string): number | string {
  if (!dateStr) return "-";
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return "-";
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function getIsoWeekKey(dateStr: string): string {
  if (!dateStr) return "";
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return "";
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const isoYear = d.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${isoYear}-W${String(weekNo).padStart(2, "0")}`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDateNL(dateStr?: string | null): string {
  if (!dateStr) return "-";
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const months = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
  const day = String(parts[2]).padStart(2, "0");
  const month = months[parts[1] - 1] || "";
  return `${day} ${month} ${parts[0]}`;
}

export function formatShortDayMonth(dateStr?: string | null): string {
  if (!dateStr) return "-";
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const months = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
  const day = String(parts[2]);
  const month = months[parts[1] - 1] || "";
  return `${day}/${month}`;
}

export function normalizeVacations(rawVacations: unknown): VacationPeriod[] {
  const list = Array.isArray(rawVacations) ? rawVacations : [];
  return list
    .map((v) => {
      if (!v || typeof v !== "object") return null;
      const obj = v as Record<string, unknown>;
      const start = typeof obj.start === "string" ? obj.start : "";
      const end = typeof obj.end === "string" ? obj.end : start;
      const label = typeof obj.label === "string" ? obj.label.trim() : "";
      const sMs = parseUtcDate(start);
      const eMs = parseUtcDate(end || start);
      if (sMs === null) return null;
      const realEnd = eMs === null || eMs < sMs ? start : end;
      return { start, end: realEnd, label };
    })
    .filter((v): v is VacationPeriod => v !== null)
    .sort((a, b) => a.start.localeCompare(b.start));
}

export function isDateInVacations(
  dateStr: string,
  vacations: VacationPeriod[],
  weekday = 5
): boolean {
  if (!isScheduledDay(dateStr, weekday)) return false;
  const d = parseUtcDate(dateStr);
  if (d === null) return false;
  return (vacations || []).some((v) => {
    const s = parseUtcDate(v.start);
    const e = parseUtcDate(v.end || v.start);
    if (s === null) return false;
    const endMs = e === null ? s : e;
    return d >= s && d <= endMs;
  });
}

export function getVacationLessonDates(vacation: VacationPeriod, weekday = 5): string[] {
  const start = vacation?.start;
  const end = vacation?.end || start;
  if (parseUtcDate(start) === null || parseUtcDate(end) === null) return [];
  const dates: string[] = [];
  let cursor = start;
  let guard = 0;
  while (cursor <= end && guard < 400) {
    if (isScheduledDay(cursor, weekday)) dates.push(cursor);
    cursor = addDays(cursor, 1);
    guard++;
  }
  return dates;
}

export interface SeasonSchedulePreview {
  lessonDates: string[];
  skippedVacationDates: Array<{ date: string; label: string }>;
  firstLessonDate: string | null;
  lastLessonDate: string | null;
}

/**
 * Berekent exact alle trainingsdatums tussen startDate en endDate op de gekozen lesdag,
 * waarbij alle vakantiedatums (en eventuele examendatum + daarna) automatisch worden overgeslagen.
 */
export function computeSeasonSchedule(
  startDate: string,
  endDate: string,
  vacations: VacationPeriod[],
  examDate = "",
  lessonWeekday = 5
): SeasonSchedulePreview {
  const weekday =
    Number.isInteger(Number(lessonWeekday)) && Number(lessonWeekday) >= 0 && Number(lessonWeekday) <= 6
      ? Number(lessonWeekday)
      : 5;
  const vacs = normalizeVacations(vacations);
  const startMs = parseUtcDate(startDate);
  const endMs = parseUtcDate(endDate);

  if (startMs === null) {
    return {
      lessonDates: [],
      skippedVacationDates: [],
      firstLessonDate: null,
      lastLessonDate: null,
    };
  }

  const effectiveEnd = endMs === null || endMs < startMs ? startDate : endDate;

  // Vind de eerste lesdag >= startDate
  let cursor = startDate;
  let guard = 0;
  while (!isScheduledDay(cursor, weekday) && guard < 7) {
    cursor = addDays(cursor, 1);
    guard++;
  }

  const lessonDates: string[] = [];
  const skippedVacationDates: Array<{ date: string; label: string }> = [];

  let safety = 0;
  while (cursor <= effectiveEnd && safety < 200) {
    safety++;
    if (examDate && cursor >= examDate) {
      break;
    }

    const matchingVac = vacs.find((v) => {
      const s = parseUtcDate(v.start);
      const e = parseUtcDate(v.end || v.start);
      const c = parseUtcDate(cursor);
      if (s === null || c === null) return false;
      const endV = e === null ? s : e;
      return c >= s && c <= endV;
    });

    if (matchingVac) {
      skippedVacationDates.push({
        date: cursor,
        label: matchingVac.label || "Vakantie",
      });
    } else {
      lessonDates.push(cursor);
    }

    cursor = addDays(cursor, 7);
  }

  return {
    lessonDates,
    skippedVacationDates,
    firstLessonDate: lessonDates[0] || null,
    lastLessonDate: lessonDates[lessonDates.length - 1] || null,
  };
}

export function getPeriodFromDate(dateStr: string): 1 | 2 | 3 | 4 {
  if (!dateStr) return 1;
  const month = Number(dateStr.split("-")[1]);
  if (month >= 9 && month <= 11) return 1;
  if (month === 12 || month === 1) return 2;
  if (month === 2 || month === 3) return 3;
  return 4;
}

export function getPeriodForLesson(
  week: Pick<LessonWeek, "date">,
  idx: number,
  total: number,
  settings?: Pick<GroupSettings, "startDate" | "endDate">
): 1 | 2 | 3 | 4 {
  const startMonth = settings?.startDate ? Number(settings.startDate.split("-")[1]) : 9;
  const endMonth = settings?.endDate ? Number(settings.endDate.split("-")[1]) : 5;
  if (startMonth >= 8 && startMonth <= 10 && endMonth >= 4 && endMonth <= 7) {
    return getPeriodFromDate(week.date);
  }
  const ratio = total > 1 ? idx / (total - 1) : 0;
  if (ratio < 0.25) return 1;
  if (ratio < 0.5) return 2;
  if (ratio < 0.75) return 3;
  return 4;
}

export function sortWeeksChronologically(weeks: LessonWeek[]): LessonWeek[] {
  return weeks.slice().sort((a, b) => (a.date || "").localeCompare(b.date || ""));
}

export function splitLessonsUpcomingAndExpired(lessons: LessonWeek[]): {
  upcoming: LessonWeek[];
  expired: LessonWeek[];
  highlightedId: string | null;
  highlightLabel: string;
  currentWeekKey: string;
} {
  const todayIso = getTodayIsoDate();
  const currentWeekKey = getIsoWeekKey(todayIso);
  const chronological = sortWeeksChronologically(lessons);
  const upcoming: LessonWeek[] = [];
  const expired: LessonWeek[] = [];

  chronological.forEach((w) => {
    const wKey = getIsoWeekKey(w.date);
    if (wKey && currentWeekKey && wKey < currentWeekKey) {
      expired.push(w);
    } else {
      upcoming.push(w);
    }
  });

  let highlightedId: string | null = null;
  let highlightLabel = "";
  const thisWeekLesson = upcoming.find((w) => getIsoWeekKey(w.date) === currentWeekKey);
  if (thisWeekLesson) {
    highlightedId = thisWeekLesson.id;
    highlightLabel = "Deze week";
  } else if (upcoming.length > 0) {
    highlightedId = upcoming[0].id;
    highlightLabel = "Eerstvolgend";
  }

  if (highlightedId) {
    const hiIdx = upcoming.findIndex((w) => w.id === highlightedId);
    if (hiIdx > 0) {
      const [hiItem] = upcoming.splice(hiIdx, 1);
      upcoming.unshift(hiItem);
    }
  }

  expired.sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  return {
    upcoming,
    expired,
    highlightedId,
    highlightLabel,
    currentWeekKey,
  };
}
