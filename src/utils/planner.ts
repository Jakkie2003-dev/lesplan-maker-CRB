import {
  EINDSPEL_OPTIONS,
  EXTRA_CONDITIE_OPTIONS,
  LEVEL_META,
  LEVEL_ORDER,
  PERIOD_INFO,
  PRIORITY_META,
} from "../data/protocols";
import {
  ExamPartDef,
  ExamPartStat,
  LessonGroup,
  LessonStatus,
  LessonWeek,
  LevelId,
  PriorityKey,
  RootState,
  SeasonStats,
  VacationPeriod,
} from "../types";
import {
  computeSeasonSchedule,
  formatDateNL,
  getIsoWeekNumber,
  getPeriodForLesson,
  normalizeVacations,
  sortWeeksChronologically,
} from "./dates";

export const STORAGE_KEY_V3 = "lifesaver_1_2_3_jaarplanner_v3";
const LEGACY_KEY_V2 = "lifesaver_1_2_jaarplanner_v2";
const LEGACY_KEY_V1 = "lifesaver1_jaarplanner_v1";

export function normalizeLevels(levels: unknown): LevelId[] {
  if (!Array.isArray(levels) || levels.length === 0) return ["ls1"];
  const valid = LEVEL_ORDER.filter((id) => levels.includes(id));
  return valid.length > 0 ? valid : ["ls1"];
}

export function formatLevelsShort(levels: LevelId[]): string {
  return normalizeLevels(levels)
    .map((id) => LEVEL_META[id].shortName)
    .join(" + ");
}

export function formatLevelsFull(levels: LevelId[]): string {
  const list = normalizeLevels(levels).map((id) => LEVEL_META[id].name);
  if (list.length === 1) return list[0];
  if (list.length === 2) return `${list[0]} & ${list[1]}`;
  return `${list[0]}, ${list[1]} & ${list[2]}`;
}

export function getPrimaryLevelId(levels: LevelId[]): LevelId {
  const norm = normalizeLevels(levels);
  return norm[norm.length - 1];
}

export function getMaxTheoryChapter(levels: LevelId[]): number {
  return normalizeLevels(levels).includes("ls3") ? 8 : 7;
}

export function getCombinedWarmup(levels: LevelId[]): string[] {
  const norm = normalizeLevels(levels);
  if (norm.length === 1) {
    return LEVEL_META[norm[0]].defaultWarmup.slice();
  }
  const warmup = [
    "Kopsprong vanaf startblok of verhoogde bassinrand",
    "50 meter schoolslag",
  ];
  if (norm.includes("ls2") || norm.includes("ls3")) {
    warmup.push("50 meter polocrawl (LS2/LS3)");
  }
  if (norm.includes("ls1") || norm.includes("ls3")) {
    warmup.push("50 meter borstcrawl (LS2: min. 25m)");
  } else {
    warmup.push("25 meter borstcrawl");
  }
  warmup.push("50 meter zeemansslag");
  warmup.push("50 meter rugcrawl");
  return warmup;
}

export function normalizeLessonStatus(status?: string | null): LessonStatus {
  if (status === "gecontroleerd" || status === "uitgevoerd") return "gecontroleerd";
  return "gegenereerd";
}

export function isLessonChecked(status?: string | null): boolean {
  return normalizeLessonStatus(status) === "gecontroleerd";
}

export function getStatusLabel(status?: string | null): string {
  return isLessonChecked(status) ? "Gecontroleerd" : "Gegenereerd";
}

export function getClothingStartDate(group?: LessonGroup | null): string {
  if (!group || !group.settings) return "2026-09-04";
  return group.settings.clothingStartDate || group.settings.startDate || "2026-09-04";
}

export function isLessonClothed(
  week: Pick<LessonWeek, "date">,
  groupOrSettings?: LessonGroup | LessonGroup["settings"] | null
): boolean {
  if (!week || !week.date) return true;
  const settings =
    groupOrSettings && "settings" in groupOrSettings
      ? groupOrSettings.settings
      : groupOrSettings;
  const start = settings && (settings.clothingStartDate || settings.startDate);
  if (!start) return true;
  return week.date >= start;
}

export function createDefaultPartPriorities(defaultPrio: PriorityKey = "belangrijk"): Record<number, PriorityKey> {
  const val: PriorityKey = PRIORITY_META[defaultPrio] ? defaultPrio : "belangrijk";
  const map: Record<number, PriorityKey> = {};
  for (let i = 1; i <= 13; i++) {
    map[i] = val;
  }
  return map;
}

export function createDefaultPartTargets(defaultCount = 4): Record<number, number> {
  const val = Math.max(0, Math.min(20, Number(defaultCount) || 4));
  const map: Record<number, number> = {};
  for (let i = 1; i <= 13; i++) {
    map[i] = val;
  }
  return map;
}

export function getPartPriority(group: LessonGroup, partId: number): PriorityKey {
  const prios = group?.settings?.partPriorities;
  const raw = prios && prios[partId];
  return raw && PRIORITY_META[raw] ? raw : "belangrijk";
}

export function getPartTarget(group: LessonGroup, partId: number): number {
  const targets = group?.settings?.partTargets;
  if (targets && targets[partId] !== undefined && targets[partId] !== null && !Number.isNaN(Number(targets[partId]))) {
    return Math.max(0, Math.min(20, Number(targets[partId])));
  }
  return Math.max(1, Math.min(20, Number(group?.settings?.normCount ?? 4) || 4));
}

export function calculateFairTargets(group: LessonGroup): Record<number, number> {
  const weeks = sortWeeksChronologically(group?.weeks || []);
  const totalWeeks = Math.max(1, weeks.length);
  const totalSlots = Math.max(13, Math.round(totalWeeks * 2.5));
  const caps: Record<number, number> = {};
  const weights: Record<number, number> = {};
  const targets: Record<number, number> = {};

  for (let i = 1; i <= 13; i++) {
    const pKey = getPartPriority(group, i);
    weights[i] = PRIORITY_META[pKey].weight;
    caps[i] = Math.min(20, totalWeeks);
    targets[i] = 0;
  }

  let remainingSlots = totalSlots;
  const activeIds: number[] = [];
  for (let i = 1; i <= 13; i++) {
    if (caps[i] > 0 && weights[i] > 0) activeIds.push(i);
  }

  activeIds.forEach((id) => {
    if (remainingSlots > 0 && targets[id] < caps[id]) {
      targets[id] += 1;
      remainingSlots -= 1;
    }
  });

  let guard = 0;
  while (remainingSlots > 0 && guard < 10) {
    guard += 1;
    const eligible = activeIds.filter((id) => targets[id] < caps[id]);
    if (eligible.length === 0) break;

    const weightSum = eligible.reduce((acc, id) => acc + weights[id], 0);
    if (weightSum <= 0) break;

    const shares = eligible.map((id) => {
      const exact = (remainingSlots * weights[id]) / weightSum;
      const floorVal = Math.min(caps[id] - targets[id], Math.floor(exact));
      return { id, floorVal, rem: exact - floorVal, weight: weights[id] };
    });

    let distributed = 0;
    shares.forEach((s) => {
      targets[s.id] += s.floorVal;
      distributed += s.floorVal;
    });
    remainingSlots -= distributed;

    if (remainingSlots > 0) {
      shares.sort((a, b) => {
        if (b.rem !== a.rem) return b.rem - a.rem;
        if (b.weight !== a.weight) return b.weight - a.weight;
        return a.id - b.id;
      });
      let addedOne = false;
      for (const s of shares) {
        if (remainingSlots <= 0) break;
        if (targets[s.id] < caps[s.id]) {
          targets[s.id] += 1;
          remainingSlots -= 1;
          addedOne = true;
        }
      }
      if (!addedOne) break;
    }
  }

  return targets;
}

export function applyFairTargetsFromPriorities(group: LessonGroup): LessonGroup {
  group.settings.partTargets = calculateFairTargets(group);
  return group;
}

export function createEmptyLesson(dateStr: string, index: number, levelsOrId: LevelId[] | LevelId): LessonWeek {
  const levels = Array.isArray(levelsOrId) ? normalizeLevels(levelsOrId) : [levelsOrId || "ls1"];
  return {
    id: `w_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 6)}`,
    date: dateStr,
    theme: "",
    status: "gegenereerd",
    targetLevels: null,
    warmup: getCombinedWarmup(levels),
    warmupNotes: "",
    subdeel: {
      techniektraining: "",
      zelfredding: "",
      watertrappen: "",
      wrikken: "",
      zwemtechnieken: "",
    },
    examParts: [],
    customParts: [],
    mainNotes: "",
    oefenvormen: {
      casussen: "",
      estafettes: "",
      samenwerking: "",
      wedstrijdvormen: "",
    },
    extra: {
      conditie: "",
      herhalingen: "",
      conditieOption: null,
    },
    eindspel: "",
    eindspelOption: null,
  };
}

export function createDefaultGroup(
  id?: string | null,
  name?: string,
  levels: LevelId[] = ["ls1"],
  overrides?: {
    seasonName?: string;
    brigadeName?: string;
    trainers?: string;
    startTime?: string;
    durationMinutes?: number;
    startDate?: string;
    endDate?: string;
    clothingStartDate?: string;
    examDate?: string;
    lessonWeekday?: number;
    normCount?: number;
    countPlannedInNorm?: boolean;
    vacations?: VacationPeriod[];
    ehbo?: boolean;
    ls2?: boolean;
  }
): LessonGroup {
  const normLevels = normalizeLevels(levels);
  const startDate = overrides?.startDate || "2026-09-04";
  const endDate = overrides?.endDate || "2027-05-28";
  const clothingStartDate = overrides?.clothingStartDate || startDate;
  const normCount = Math.max(1, Math.min(20, Number(overrides?.normCount) || 4));
  const vacations = normalizeVacations(overrides?.vacations);
  const examDate = overrides?.examDate || "";
  const lessonWeekday =
    overrides?.lessonWeekday !== undefined &&
    Number.isInteger(Number(overrides.lessonWeekday)) &&
    Number(overrides.lessonWeekday) >= 0 &&
    Number(overrides.lessonWeekday) <= 6
      ? Number(overrides.lessonWeekday)
      : 5;

  const schedule = computeSeasonSchedule(startDate, endDate, vacations, examDate, lessonWeekday);

  const group: LessonGroup = {
    id: id || `grp_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    name: name || formatLevelsFull(normLevels),
    levels: normLevels,
    customParts: [],
    settings: {
      seasonName: overrides?.seasonName || "Seizoen 2026-2027",
      brigadeName: overrides?.brigadeName || "Reddingsbrigade Opleidingsteam",
      trainers: overrides?.trainers || "",
      startTime: overrides?.startTime || "19:00",
      durationMinutes: Math.max(15, Math.min(240, Number(overrides?.durationMinutes) || 60)),
      startDate,
      endDate,
      lessonWeekday,
      clothingStartDate,
      examDate,
      lessonCount: schedule.lessonDates.length,
      normCount,
      partPriorities: createDefaultPartPriorities("belangrijk"),
      partTargets: createDefaultPartTargets(normCount),
      countPlannedInNorm: Boolean(overrides?.countPlannedInNorm),
      vacations,
      entryChecks: {
        ehbo: Boolean(overrides?.ehbo),
        ls2: Boolean(overrides?.ls2),
      },
    },
    theoryChaptersDone: [],
    weeks: schedule.lessonDates.map((d, idx) => createEmptyLesson(d, idx, normLevels)),
  };

  applyFairTargetsFromPriorities(group);
  return group;
}

export function normalizeGroup(
  raw: unknown,
  fallbackId: string,
  fallbackName: string,
  fallbackLevels: LevelId[]
): LessonGroup {
  const g = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const levels = normalizeLevels(g.levels || fallbackLevels);
  const base = createDefaultGroup(
    typeof g.id === "string" ? g.id : fallbackId,
    typeof g.name === "string" ? g.name : fallbackName || formatLevelsFull(levels),
    levels
  );
  const rawSet = (g.settings && typeof g.settings === "object" ? g.settings : {}) as Record<string, unknown>;
  const normCount = Math.max(1, Math.min(20, Number(rawSet.normCount) || base.settings.normCount));

  const partPriorities = createDefaultPartPriorities("belangrijk");
  if (rawSet.partPriorities && typeof rawSet.partPriorities === "object") {
    const pp = rawSet.partPriorities as Record<string, PriorityKey>;
    for (let i = 1; i <= 13; i++) {
      if (PRIORITY_META[pp[i]]) {
        partPriorities[i] = pp[i];
      }
    }
  }

  const partTargets = createDefaultPartTargets(normCount);
  if (rawSet.partTargets && typeof rawSet.partTargets === "object") {
    const pt = rawSet.partTargets as Record<string, number>;
    for (let i = 1; i <= 13; i++) {
      if (pt[i] !== undefined && !Number.isNaN(Number(pt[i]))) {
        partTargets[i] = Math.max(0, Math.min(20, Number(pt[i])));
      }
    }
  }

  const rawWeeks = Array.isArray(g.weeks) ? g.weeks : base.weeks;
  const weeks: LessonWeek[] = rawWeeks.map((item, idx) => {
    const w = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    const empty = createEmptyLesson(
      typeof w.date === "string" ? w.date : base.settings.startDate,
      idx,
      levels
    );
    const rawExtra = (w.extra && typeof w.extra === "object" ? w.extra : {}) as Record<string, unknown>;
    return {
      ...empty,
      id: typeof w.id === "string" ? w.id : empty.id,
      date: typeof w.date === "string" ? w.date : empty.date,
      theme: typeof w.theme === "string" ? w.theme : "",
      status: normalizeLessonStatus(typeof w.status === "string" ? w.status : undefined),
      targetLevels:
        Array.isArray(w.targetLevels) && w.targetLevels.length > 0
          ? normalizeLevels(w.targetLevels)
          : null,
      warmup:
        Array.isArray(w.warmup) && w.warmup.length > 0
          ? w.warmup.map(String)
          : getCombinedWarmup(levels),
      warmupNotes: typeof w.warmupNotes === "string" ? w.warmupNotes : "",
      subdeel: {
        ...empty.subdeel,
        ...(w.subdeel && typeof w.subdeel === "object" ? (w.subdeel as LessonWeek["subdeel"]) : {}),
      },
      examParts: Array.isArray(w.examParts)
        ? w.examParts.map(Number).filter((n) => n >= 1 && n <= 13)
        : [],
      customParts: Array.isArray(w.customParts) ? w.customParts.map(String) : [],
      mainNotes: typeof w.mainNotes === "string" ? w.mainNotes : "",
      oefenvormen: {
        ...empty.oefenvormen,
        ...(w.oefenvormen && typeof w.oefenvormen === "object"
          ? (w.oefenvormen as LessonWeek["oefenvormen"])
          : {}),
      },
      extra: {
        conditie: typeof rawExtra.conditie === "string" ? rawExtra.conditie : "",
        herhalingen: typeof rawExtra.herhalingen === "string" ? rawExtra.herhalingen : "",
        conditieOption:
          typeof rawExtra.conditieOption === "string" &&
          EXTRA_CONDITIE_OPTIONS.some((o) => o.id === rawExtra.conditieOption)
            ? rawExtra.conditieOption
            : null,
      },
      eindspel: typeof w.eindspel === "string" ? w.eindspel : "",
      eindspelOption:
        typeof w.eindspelOption === "string" &&
        EINDSPEL_OPTIONS.some((o) => o.id === w.eindspelOption)
          ? w.eindspelOption
          : null,
    };
  });

  const examDate = typeof rawSet.examDate === "string" ? rawSet.examDate : "";
  const activeWeeks = examDate ? weeks.filter((w) => w.date && w.date < examDate) : weeks;
  const sortedDates = sortWeeksChronologically(activeWeeks)
    .map((w) => w.date)
    .filter(Boolean);
  const startDate =
    typeof rawSet.startDate === "string" ? rawSet.startDate : sortedDates[0] || base.settings.startDate;
  const endDate =
    typeof rawSet.endDate === "string"
      ? rawSet.endDate
      : sortedDates[sortedDates.length - 1] || base.settings.endDate;
  const clothingStartDate =
    typeof rawSet.clothingStartDate === "string" ? rawSet.clothingStartDate : startDate;
  const vacations = normalizeVacations(rawSet.vacations);
  const lessonWeekday =
    rawSet.lessonWeekday !== undefined &&
    Number.isInteger(Number(rawSet.lessonWeekday)) &&
    Number(rawSet.lessonWeekday) >= 0 &&
    Number(rawSet.lessonWeekday) <= 6
      ? Number(rawSet.lessonWeekday)
      : 5;

  const rawChecks = (rawSet.entryChecks && typeof rawSet.entryChecks === "object"
    ? rawSet.entryChecks
    : {}) as Record<string, unknown>;

  return {
    id: typeof g.id === "string" ? g.id : fallbackId,
    name: typeof g.name === "string" ? g.name : fallbackName || formatLevelsFull(levels),
    levels,
    customParts: Array.isArray(g.customParts)
      ? g.customParts
          .map((part) => {
            const p = part as Record<string, unknown>;
            return {
              id: String(p?.id || ""),
              name: String(p?.name || "").trim(),
            };
          })
          .filter((part) => part.id && part.name)
      : [],
    settings: {
      seasonName: typeof rawSet.seasonName === "string" ? rawSet.seasonName : base.settings.seasonName,
      brigadeName: typeof rawSet.brigadeName === "string" ? rawSet.brigadeName : base.settings.brigadeName,
      trainers: typeof rawSet.trainers === "string" ? rawSet.trainers : "",
      startTime: typeof rawSet.startTime === "string" ? rawSet.startTime : "19:00",
      durationMinutes: Math.max(15, Math.min(240, Number(rawSet.durationMinutes) || 60)),
      startDate,
      endDate,
      lessonWeekday,
      clothingStartDate,
      examDate,
      lessonCount: activeWeeks.length,
      normCount,
      partPriorities,
      partTargets,
      countPlannedInNorm: Boolean(rawSet.countPlannedInNorm),
      vacations,
      entryChecks: {
        ehbo: Boolean(rawChecks.ehbo ?? rawSet.entryCheckCompleted),
        ls2: Boolean(rawChecks.ls2),
      },
    },
    theoryChaptersDone: Array.isArray(g.theoryChaptersDone) ? g.theoryChaptersDone.map(Number) : [],
    weeks: activeWeeks,
  };
}

export function createDefaultState(): RootState {
  const groups = [
    createDefaultGroup("grp_ls1", "Lifesaver 1", ["ls1"]),
    createDefaultGroup("grp_ls2", "Lifesaver 2", ["ls2"]),
    createDefaultGroup("grp_ls3", "Lifesaver 3", ["ls3"]),
    createDefaultGroup("grp_ls12", "Lifesaver 1 & 2 (Combi)", ["ls1", "ls2"]),
  ];
  return {
    activeGroupId: "grp_ls1",
    groups,
  };
}

const EMBEDDED_EXPORT_ID_KEY = "lifesaver_1_2_3_embedded_export_id";

function normalizeRootState(parsed: { activeGroupId?: string; groups?: unknown[] }): RootState | null {
  if (!parsed || !Array.isArray(parsed.groups) || parsed.groups.length === 0) return null;
  const groups = parsed.groups.map((g, idx) =>
    normalizeGroup(g, `grp_${idx}`, `Lesgroep ${idx + 1}`, ["ls1"])
  );
  const activeGroupId = groups.some((g) => g.id === parsed.activeGroupId)
    ? (parsed.activeGroupId as string)
    : groups[0].id;
  return { activeGroupId, groups };
}

export function loadState(): RootState {
  try {
    if (typeof document !== "undefined") {
      const embeddedRaw = document.getElementById("lifesaver-embedded-state")?.textContent?.trim();
      if (embeddedRaw) {
        const embeddedParsed = JSON.parse(embeddedRaw) as {
          exportId?: string;
          state?: { activeGroupId?: string; groups?: unknown[] };
          activeGroupId?: string;
          groups?: unknown[];
        };
        const rawState = embeddedParsed.state || embeddedParsed;
        const normalizedEmbedded = normalizeRootState(rawState);
        if (normalizedEmbedded) {
          let lastExportId: string | null = null;
          try {
            lastExportId = localStorage.getItem(EMBEDDED_EXPORT_ID_KEY);
          } catch {
            return normalizedEmbedded;
          }
          if (embeddedParsed.exportId && lastExportId !== embeddedParsed.exportId) {
            try {
              localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(normalizedEmbedded));
              localStorage.setItem(EMBEDDED_EXPORT_ID_KEY, embeddedParsed.exportId);
            } catch {
              // Ignore storage quota / file:// restriction
            }
            return normalizedEmbedded;
          }
        }
      }
    }

    const rawV3 = localStorage.getItem(STORAGE_KEY_V3);
    if (rawV3) {
      const parsed = JSON.parse(rawV3) as { activeGroupId?: string; groups?: unknown[] };
      const normalized = normalizeRootState(parsed);
      if (normalized) return normalized;
    }

    const rawV2 = localStorage.getItem(LEGACY_KEY_V2);
    if (rawV2) {
      const p2 = JSON.parse(rawV2) as { activeLevel?: string; profiles?: { ls1?: unknown; ls2?: unknown } };
      if (p2 && p2.profiles) {
        const g1 = normalizeGroup(p2.profiles.ls1, "grp_ls1", "Lifesaver 1", ["ls1"]);
        const g2 = normalizeGroup(p2.profiles.ls2, "grp_ls2", "Lifesaver 2", ["ls2"]);
        const g3 = createDefaultGroup("grp_ls3", "Lifesaver 3", ["ls3"]);
        const g12 = createDefaultGroup("grp_ls12", "Lifesaver 1 & 2 (Combi)", ["ls1", "ls2"]);
        return {
          activeGroupId: p2.activeLevel === "ls2" ? "grp_ls2" : "grp_ls1",
          groups: [g1, g2, g3, g12],
        };
      }
    }

    const rawV1 = localStorage.getItem(LEGACY_KEY_V1);
    if (rawV1) {
      const legacy = JSON.parse(rawV1) as { weeks?: unknown[] };
      if (legacy && Array.isArray(legacy.weeks)) {
        return {
          activeGroupId: "grp_ls1",
          groups: [
            normalizeGroup(legacy, "grp_ls1", "Lifesaver 1", ["ls1"]),
            createDefaultGroup("grp_ls2", "Lifesaver 2", ["ls2"]),
            createDefaultGroup("grp_ls3", "Lifesaver 3", ["ls3"]),
            createDefaultGroup("grp_ls12", "Lifesaver 1 & 2 (Combi)", ["ls1", "ls2"]),
          ],
        };
      }
    }
  } catch {
    // Fallback naar standaardstaat
  }
  return createDefaultState();
}

export function saveState(state: RootState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function computeExamStats(group: LessonGroup): SeasonStats {
  const levels = normalizeLevels(group.levels);
  const primaryMeta = LEVEL_META[getPrimaryLevelId(levels)];
  const defaultNorm = Math.max(1, Number(group.settings.normCount) || 4);
  const includePlanned = Boolean(group.settings.countPlannedInNorm);
  const sortedWeeks = sortWeeksChronologically(group.weeks);

  const statsMap: Record<number, Omit<ExamPartStat, "activeCount" | "totalScheduled" | "norm" | "level" | "statusLabel">> = {};

  primaryMeta.parts.forEach((part) => {
    const protocolsByLevel = levels.map((lid) => {
      const lp = LEVEL_META[lid].parts.find((p) => p.id === part.id) || part;
      return {
        levelId: lid,
        shortName: LEVEL_META[lid].shortName,
        name: lp.name,
        attire: lp.attire,
        protocol: lp.protocol,
        mainDrill: lp.mainDrill,
        subdeel: lp.subdeel,
        oefenvorm: lp.oefenvorm,
      };
    });

    const prioKey = getPartPriority(group, part.id);
    statsMap[part.id] = {
      part,
      protocolsByLevel,
      priority: prioKey,
      priorityMeta: PRIORITY_META[prioKey],
      target: getPartTarget(group, part.id),
      executedCount: 0,
      plannedCount: 0,
      lastExecutedDate: null,
      lastExecutedWeek: null,
      lastPlannedDate: null,
    };
  });

  sortedWeeks.forEach((week) => {
    const weekNum = getIsoWeekNumber(week.date);
    const parts = Array.isArray(week.examParts) ? week.examParts : [];
    parts.forEach((partId) => {
      const entry = statsMap[partId];
      if (!entry) return;
      if (isLessonChecked(week.status)) {
        entry.executedCount += 1;
        entry.lastExecutedDate = week.date;
        entry.lastExecutedWeek = weekNum;
      } else {
        entry.plannedCount += 1;
        entry.lastPlannedDate = week.date;
      }
    });
  });

  const list: ExamPartStat[] = primaryMeta.parts.map((part) => {
    const s = statsMap[part.id];
    const target = s.target;
    const activeCount = includePlanned ? s.executedCount + s.plannedCount : s.executedCount;
    const totalScheduled = s.executedCount + s.plannedCount;

    let level: "red" | "orange" | "green" = "red";
    let statusLabel = "Onvoldoende";
    if (target === 0) {
      level = "green";
      statusLabel = "Niet vereist (0x)";
    } else if (activeCount >= target) {
      level = "green";
      statusLabel = "Voldoende geoefend";
    } else if (target > 1 && activeCount >= Math.ceil(target / 2)) {
      level = "orange";
      statusLabel = "Aandacht nodig";
    }

    return {
      ...s,
      activeCount,
      totalScheduled,
      norm: target,
      level,
      statusLabel,
    };
  });

  const requiredParts = list.filter((i) => i.norm > 0);
  const denomList = requiredParts.length > 0 ? requiredParts : list;

  const totalLessons = sortedWeeks.length;
  const executedLessons = sortedWeeks.filter((w) => isLessonChecked(w.status)).length;
  const plannedLessons = sortedWeeks.filter((w) => !isLessonChecked(w.status)).length;
  const unscheduledLessons = sortedWeeks.filter((w) => (w.examParts || []).length === 0).length;

  const executedCoverageRatio =
    denomList.reduce((acc, item) => acc + Math.min(1, item.norm > 0 ? item.executedCount / item.norm : 1), 0) /
    denomList.length;
  const scheduledCoverageRatio =
    denomList.reduce((acc, item) => acc + Math.min(1, item.norm > 0 ? item.totalScheduled / item.norm : 1), 0) /
    denomList.length;

  const partsOnNormExecuted = denomList.filter((i) => i.executedCount >= i.norm).length;
  const partsOnNormScheduled = denomList.filter((i) => i.totalScheduled >= i.norm).length;

  return {
    norm: defaultNorm,
    includePlanned,
    list,
    requiredCount: denomList.length,
    totalLessons,
    executedLessons,
    plannedLessons,
    unscheduledLessons,
    coverageExecutedPct: Math.round(executedCoverageRatio * 100),
    coverageScheduledPct: Math.round(scheduledCoverageRatio * 100),
    partsOnNormExecuted,
    partsOnNormScheduled,
  };
}

export function buildLessonContentFromParts(
  selectedParts: ExamPartDef[],
  week: LessonWeek,
  period: 1 | 2 | 3 | 4,
  isExamPrep: boolean,
  levelsInput: LevelId[],
  clothedAllowed: boolean
) {
  const levels = normalizeLevels(levelsInput);
  const labelShort = formatLevelsShort(levels);
  const labelFull = formatLevelsFull(levels);
  const maxChap = getMaxTheoryChapter(levels);

  const getPartForLevel = (partId: number, lid: LevelId) =>
    LEVEL_META[lid].parts.find((p) => p.id === partId) ||
    LEVEL_META.ls1.parts.find((p) => p.id === partId)!;

  const primary = selectedParts[0];
  const secondary = selectedParts[1] || selectedParts[0];

  const themeNames = selectedParts.map((p) => p.name).join(" & ");
  const theme = isExamPrep
    ? `${labelShort} Examentraining: ${themeNames}`
    : `${PERIOD_INFO[period].short}: ${themeNames}`;

  const subdeel = {
    techniektraining: selectedParts
      .map((p) => {
        if (levels.length === 1) {
          return `${p.name}: ${getPartForLevel(p.id, levels[0]).subdeel.techniektraining}`;
        }
        return (
          `${p.name}: ` +
          levels
            .map((lid) => `[${LEVEL_META[lid].shortName}] ${getPartForLevel(p.id, lid).subdeel.techniektraining}`)
            .join(" | ")
        );
      })
      .join("\n"),
    zelfredding: levels
      .map(
        (lid) =>
          (levels.length > 1 ? `[${LEVEL_META[lid].shortName}] ` : "") +
          getPartForLevel(primary.id, lid).subdeel.zelfredding
      )
      .join("\n"),
    watertrappen: levels
      .map(
        (lid) =>
          (levels.length > 1 ? `[${LEVEL_META[lid].shortName}] ` : "") +
          getPartForLevel(secondary.id, lid).subdeel.watertrappen
      )
      .join("\n"),
    wrikken: levels
      .map(
        (lid) =>
          (levels.length > 1 ? `[${LEVEL_META[lid].shortName}] ` : "") +
          getPartForLevel(primary.id, lid).subdeel.wrikken
      )
      .join("\n"),
    zwemtechnieken: selectedParts
      .map((p) =>
        levels
          .map(
            (lid) =>
              (levels.length > 1 ? `[${LEVEL_META[lid].shortName}] ` : "") +
              getPartForLevel(p.id, lid).subdeel.zwemtechnieken
          )
          .join(" ")
      )
      .join(" "),
  };

  const mainNotes = selectedParts
    .map((p, idx) => {
      if (levels.length === 1) {
        const lp = getPartForLevel(p.id, levels[0]);
        return `${idx + 1}. ${lp.name} (${lp.attire}): ${lp.mainDrill}\n   Exameneis: ${lp.protocol}`;
      }
      const perLevel = levels
        .map((lid) => {
          const lp = getPartForLevel(p.id, lid);
          return `   - ${LEVEL_META[lid].shortName}: ${lp.mainDrill}\n     Exameneis: ${lp.protocol}`;
        })
        .join("\n");
      return `${idx + 1}. ${p.name}\n${perLevel}`;
    })
    .join("\n\n");

  const oefenvormen = {
    casussen: isExamPrep
      ? `Proefexamen casus (${labelFull}): ${getPartForLevel(primary.id, getPrimaryLevelId(levels)).oefenvorm.casus} Combineer met ${secondary.name.toLowerCase()}.`
      : levels
          .map(
            (lid) =>
              (levels.length > 1 ? `[${LEVEL_META[lid].shortName}] ` : "") +
              getPartForLevel(primary.id, lid).oefenvorm.casus
          )
          .join("\n"),
    estafettes: levels
      .map(
        (lid) =>
          (levels.length > 1 ? `[${LEVEL_META[lid].shortName}] ` : "") +
          getPartForLevel(secondary.id, lid).oefenvorm.estafette
      )
      .join("\n"),
    samenwerking: levels
      .map(
        (lid) =>
          (levels.length > 1 ? `[${LEVEL_META[lid].shortName}] ` : "") +
          getPartForLevel(primary.id, lid).oefenvorm.samenwerking
      )
      .join("\n"),
    wedstrijdvormen: levels
      .map(
        (lid) =>
          (levels.length > 1 ? `[${LEVEL_META[lid].shortName}] ` : "") +
          getPartForLevel(secondary.id, lid).oefenvorm.wedstrijd
      )
      .join("\n"),
  };

  const theoryChapter = ((week.date ? Number(week.date.split("-")[1]) : 1) % maxChap) + 1;
  const attireWord = clothedAllowed ? "gekleed" : "in zwemkleding";
  const conditieLines = levels.map((lid) => {
    const prefix = levels.length > 1 ? `[${LEVEL_META[lid].shortName}] ` : "";
    if (lid === "ls3") {
      if (period === 1) return prefix + `250m ${attireWord} doorzwemmen (school, polo, rug, zeemans, borstcrawl).`;
      if (period === 2) return prefix + "75m zwemvliezen borstcrawl (< 1 min) + 25m onderwateropbouw.";
      return prefix + `250m (${attireWord}) binnen 7 min (min. 3 borstslagen & 2 rugslagen, ≥25m/slag).`;
    }
    if (lid === "ls2") {
      if (period === 1) return prefix + `225m ${attireWord} doorzwemmen (school, polo, rug, zeemans, 25m borstcrawl).`;
      if (period === 2) return prefix + "50m zwemvliezen tempo-blokken (< 40s) + 25m onderwateropbouw.";
      return prefix + `225m (${attireWord}) binnen 6 min 15 sec (min. 3 borstslagen & 2 rugslagen).`;
    }
    if (period === 1) return prefix + `200m ${attireWord} doorzwemmen (schoolslag, borstcrawl, zeemansslag, rugcrawl).`;
    if (period === 2) return prefix + "50m zwemvliezen tempo (< 40s) + 20m onderwater met schoolslag ogen boven.";
    return prefix + `200m (${attireWord}) binnen 5 min 30 sec (min. 2 borstslagen & 1 rugslag).`;
  });

  return {
    theme,
    warmup: getCombinedWarmup(levels),
    subdeel,
    examParts: selectedParts.map((p) => p.id),
    mainNotes,
    oefenvormen,
    extra: {
      conditie: conditieLines.join("\n"),
      herhalingen: isExamPrep
        ? `Theorieherhaling Handleiding Life Saver H1 t/m H${maxChap} (${labelFull}) en proefbeoordeling.`
        : `Behandel Handleiding Life Saver hoofdstuk ${theoryChapter} (van H1 t/m H${maxChap}) op de kant en herhaal vorige les.`,
      conditieOption: null as string | null,
    },
  };
}

export function generateTrainingForWeek(group: LessonGroup, weekId: string): {
  group: LessonGroup;
  chosenNames: string[];
} {
  const week = group.weeks.find((w) => w.id === weekId);
  if (!week) return { group, chosenNames: [] };

  const activeLevels =
    week.targetLevels && week.targetLevels.length > 0
      ? normalizeLevels(week.targetLevels)
      : normalizeLevels(group.levels);
  const labelFull = formatLevelsFull(activeLevels);
  const clothedAllowed = isLessonClothed(week, group);
  const clothingDate = getClothingStartDate(group);

  const stats = computeExamStats(group);
  const sorted = sortWeeksChronologically(group.weeks);
  const wIdx = Math.max(0, sorted.findIndex((w) => w.id === weekId));
  const period = getPeriodForLesson(week, wIdx, sorted.length, group.settings);

  const eligible = stats.list.filter((item) => item.norm > 0);
  const basePool = eligible.length > 0 ? eligible : stats.list;

  const candidates = basePool.slice().sort((a, b) => {
    const relDefA = a.norm > 0 ? (a.norm - a.totalScheduled) / a.norm : 0;
    const relDefB = b.norm > 0 ? (b.norm - b.totalScheduled) / b.norm : 0;
    if (Math.abs(relDefB - relDefA) > 0.001) return relDefB - relDefA;
    const wDiff = PRIORITY_META[b.priority].weight - PRIORITY_META[a.priority].weight;
    if (wDiff !== 0) return wDiff;
    const totalDiff = a.totalScheduled - b.totalScheduled;
    if (totalDiff !== 0) return totalDiff;
    const aMatch = a.part.period === period ? 0 : 1;
    const bMatch = b.part.period === period ? 0 : 1;
    if (aMatch !== bMatch) return aMatch - bMatch;
    return a.part.id - b.part.id;
  });

  const pool = candidates.length > 0 ? candidates : stats.list;
  const chosenParts = [pool[0].part];
  if (pool[1]) chosenParts.push(pool[1].part);
  if (pool[2] && pool[2].totalScheduled < pool[2].norm) {
    chosenParts.push(pool[2].part);
  }

  const generated = buildLessonContentFromParts(
    chosenParts,
    week,
    period,
    period === 4,
    activeLevels,
    clothedAllowed
  );

  week.theme = generated.theme;
  if (!week.warmup || week.warmup.length === 0) {
    week.warmup = generated.warmup;
  }
  week.warmupNotes = clothedAllowed
    ? `Standaard verplicht inzwemmen voor ${labelFull} (met kleding toegestaan vanaf ${formatDateNL(clothingDate)}).`
    : `In zwemkleding — kledingzwemmen start vanaf ${formatDateNL(clothingDate)}.`;
  week.examParts = generated.examParts;
  week.mainNotes = generated.mainNotes;
  week.extra = generated.extra;
  if (!isLessonChecked(week.status)) {
    week.status = "gegenereerd";
  }

  return { group, chosenNames: chosenParts.map((p) => p.name) };
}

export function syncWeekTrainingFromExamParts(week: LessonWeek, group: LessonGroup): void {
  const activeLevels =
    week.targetLevels && week.targetLevels.length > 0
      ? normalizeLevels(week.targetLevels)
      : normalizeLevels(group.levels);
  const primaryMeta = LEVEL_META[getPrimaryLevelId(activeLevels)];
  const partIds = Array.isArray(week.examParts) ? week.examParts : [];
  const selectedParts = primaryMeta.parts.filter((p) => partIds.includes(p.id));

  if (selectedParts.length === 0) {
    week.theme = "";
    week.mainNotes = "";
    week.extra = { conditie: "", herhalingen: "", conditieOption: null };
    return;
  }

  const sorted = sortWeeksChronologically(group.weeks);
  const wIdx = Math.max(0, sorted.findIndex((w) => w.id === week.id));
  const period = getPeriodForLesson(week, wIdx, sorted.length, group.settings);
  const clothedAllowed = isLessonClothed(week, group);
  const generated = buildLessonContentFromParts(
    selectedParts,
    week,
    period,
    period === 4,
    activeLevels,
    clothedAllowed
  );

  week.theme = generated.theme;
  if (!Array.isArray(week.warmup) || week.warmup.length === 0) {
    week.warmup = generated.warmup;
  }
  week.mainNotes = generated.mainNotes;
  week.extra = generated.extra;
  if (!isLessonChecked(week.status)) {
    week.status = "gegenereerd";
  }
}

export function generateSeasonTrainings(
  group: LessonGroup,
  overwritePlanned = true
): { group: LessonGroup; updatedCount: number } {
  const levels = normalizeLevels(group.levels);
  const primaryMeta = LEVEL_META[getPrimaryLevelId(levels)];
  const clothingDate = getClothingStartDate(group);
  const sorted = sortWeeksChronologically(group.weeks);

  const counts: Record<number, number> = {};
  const targets: Record<number, number> = {};
  primaryMeta.parts.forEach((p) => {
    counts[p.id] = 0;
    targets[p.id] = getPartTarget(group, p.id);
  });

  sorted.forEach((w) => {
    if (group.settings.examDate && w.date === group.settings.examDate) return;
    if (isLessonChecked(w.status) || (!overwritePlanned && (w.examParts || []).length > 0)) {
      (w.examParts || []).forEach((id) => {
        if (counts[id] !== undefined) counts[id] += 1;
      });
    }
  });

  const editableFlags = sorted.map(
    (w) => !isLessonChecked(w.status) && (overwritePlanned || (w.examParts || []).length === 0)
  );

  let remainingTotalWeeks = editableFlags.filter(Boolean).length;
  let updatedCount = 0;
  let prevWeekPartIds = new Set<number>();

  sorted.forEach((week, idx) => {
    if (!editableFlags[idx]) {
      prevWeekPartIds = new Set(week.examParts || []);
      return;
    }

    const activeLevels =
      week.targetLevels && week.targetLevels.length > 0 ? normalizeLevels(week.targetLevels) : levels;
    const period = getPeriodForLesson(week, idx, sorted.length, group.settings);
    const clothedAllowed = isLessonClothed(week, group);

    const inPeriodFocus = (p: ExamPartDef) => {
      if (period === 1) return p.id >= 1 && p.id <= 5;
      if (period === 2) return p.id >= 6 && p.id <= 9;
      if (period === 3) return p.id >= 10 && p.id <= 13;
      return true;
    };

    const totalDeficit = primaryMeta.parts.reduce(
      (acc, p) => acc + Math.max(0, targets[p.id] - counts[p.id]),
      0
    );
    const neededPerWeek = remainingTotalWeeks > 0 ? Math.ceil(totalDeficit / remainingTotalWeeks) : 2;
    const countPerLesson = Math.max(
      period === 4 ? 3 : 2,
      Math.min(4, neededPerWeek || (period === 4 ? 3 : 2))
    );

    remainingTotalWeeks = Math.max(0, remainingTotalWeeks - 1);

    const eligibleActive = primaryMeta.parts.filter((p) => targets[p.id] > 0);
    const sourceParts = eligibleActive.length > 0 ? eligibleActive : primaryMeta.parts;

    const scorePart = (p: ExamPartDef) => {
      const target = Math.max(1, targets[p.id]);
      const def = Math.max(0, targets[p.id] - counts[p.id]);
      const relDef = def / target;
      const prioWeight = PRIORITY_META[getPartPriority(group, p.id)].weight;
      const focusBonus = inPeriodFocus(p) ? 0.14 : 0;
      const repeatPenalty = prevWeekPartIds.has(p.id) ? -0.22 : 0;
      const needsWork = def > 0 ? 10 : 0;
      return needsWork + relDef * 3 + prioWeight * 0.18 + focusBonus + repeatPenalty - counts[p.id] * 0.04;
    };

    const ranked = sourceParts.slice().sort((a, b) => {
      const diff = scorePart(b) - scorePart(a);
      if (Math.abs(diff) > 0.0001) return diff;
      return ((a.id + idx) % 13) - ((b.id + idx) % 13);
    });

    const selected = ranked.slice(0, Math.min(countPerLesson, ranked.length));
    selected.forEach((p) => {
      counts[p.id] += 1;
    });
    prevWeekPartIds = new Set(selected.map((p) => p.id));

    const generated = buildLessonContentFromParts(
      selected,
      week,
      period,
      period === 4,
      activeLevels,
      clothedAllowed
    );
    week.theme = generated.theme;
    week.warmup = generated.warmup;
    week.warmupNotes = clothedAllowed
      ? ""
      : `Training in zwemkleding (kledingzwemmen start vanaf ${formatDateNL(clothingDate)}).`;
    week.examParts = generated.examParts;
    week.mainNotes = generated.mainNotes;
    week.extra = generated.extra;
    week.status = "gegenereerd";
    updatedCount += 1;
  });

  return { group, updatedCount };
}

/**
 * Past startdatum, einddatum, lesdag, vakanties en examendatum toe op de lesgroep,
 * en maakt EXACT het bijbehorende aantal trainingslessen aan (vakanties overgeslagen).
 */
export function applySeasonScheduleToGroup(
  group: LessonGroup,
  params: {
    startDate: string;
    endDate: string;
    lessonWeekday: number;
    vacations: VacationPeriod[];
    examDate?: string;
    clothingStartDate?: string;
    levels?: LevelId[];
    preserveCheckedByDate?: boolean;
  }
): { group: LessonGroup; lessonDates: string[]; skippedCount: number } {
  const levels = normalizeLevels(params.levels || group.levels);
  const vacations = normalizeVacations(params.vacations);
  const examDate = params.examDate || "";
  const schedule = computeSeasonSchedule(
    params.startDate,
    params.endDate,
    vacations,
    examDate,
    params.lessonWeekday
  );

  const existingByDate = new Map<string, LessonWeek>();
  if (params.preserveCheckedByDate !== false) {
    sortWeeksChronologically(group.weeks).forEach((w) => {
      if (w.date) existingByDate.set(w.date, w);
    });
  }

  const nextWeeks: LessonWeek[] = schedule.lessonDates.map((d, idx) => {
    const match = existingByDate.get(d);
    if (match) {
      return { ...match, date: d };
    }
    return createEmptyLesson(d, idx, levels);
  });

  group.levels = levels;
  group.settings.startDate = params.startDate;
  group.settings.endDate = params.endDate;
  group.settings.lessonWeekday = params.lessonWeekday;
  group.settings.vacations = vacations;
  group.settings.examDate = examDate;
  group.settings.clothingStartDate = params.clothingStartDate || params.startDate;
  group.settings.lessonCount = nextWeeks.length;
  group.weeks = nextWeeks;

  applyFairTargetsFromPriorities(group);

  return {
    group,
    lessonDates: schedule.lessonDates,
    skippedCount: schedule.skippedVacationDates.length,
  };
}

export function findExtraConditieOptionByText(text?: string | null) {
  const norm = String(text || "").trim();
  if (!norm) return null;
  return EXTRA_CONDITIE_OPTIONS.find((o) => o.text.trim() === norm) || null;
}

export function findEindspelOptionByText(text?: string | null) {
  const norm = String(text || "").trim();
  if (!norm) return null;
  return EINDSPEL_OPTIONS.find((o) => o.text.trim() === norm) || null;
}
