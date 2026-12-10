export type LevelId = "ls1" | "ls2" | "ls3";

export type LessonStatus = "gegenereerd" | "gecontroleerd";

export type PriorityKey = "minst" | "belangrijk" | "meest";

export type TabKey = "dashboard" | "jaarplanning" | "trainingen" | "instellingen";

export interface VacationPeriod {
  label: string;
  start: string;
  end: string;
}

export interface CustomPart {
  id: string;
  name: string;
}

export interface ExamPartDef {
  id: number;
  name: string;
  attire: string;
  period: 1 | 2 | 3 | 4;
  protocol: string;
  mainDrill: string;
  subdeel: {
    techniektraining: string;
    zelfredding: string;
    watertrappen: string;
    wrikken: string;
    zwemtechnieken: string;
  };
  oefenvorm: {
    casus: string;
    estafette: string;
    samenwerking: string;
    wedstrijd: string;
  };
}

export interface LevelMeta {
  id: LevelId;
  name: string;
  shortName: string;
  maxTheoryChapter?: number;
  entryRequirement: string;
  theoryTitle: string;
  theoryRequirement: string;
  defaultWarmup: string[];
  parts: ExamPartDef[];
}

export interface LessonWeek {
  id: string;
  date: string;
  theme: string;
  status: LessonStatus;
  targetLevels: LevelId[] | null;
  warmup: string[];
  warmupNotes: string;
  subdeel: {
    techniektraining: string;
    zelfredding: string;
    watertrappen: string;
    wrikken: string;
    zwemtechnieken: string;
  };
  examParts: number[];
  customParts: string[];
  mainNotes: string;
  oefenvormen: {
    casussen: string;
    estafettes: string;
    samenwerking: string;
    wedstrijdvormen: string;
  };
  extra: {
    conditie: string;
    herhalingen: string;
    conditieOption: string | null;
  };
  eindspel: string;
  eindspelOption: string | null;
}

export interface GroupSettings {
  seasonName: string;
  brigadeName: string;
  trainers: string;
  startTime: string;
  durationMinutes: number;
  startDate: string;
  endDate: string;
  lessonWeekday: number;
  clothingStartDate: string;
  examDate: string;
  lessonCount: number;
  normCount: number;
  partPriorities: Record<number, PriorityKey>;
  partTargets: Record<number, number>;
  countPlannedInNorm: boolean;
  vacations: VacationPeriod[];
  entryChecks: {
    ehbo: boolean;
    ls2: boolean;
  };
}

export interface LessonGroup {
  id: string;
  name: string;
  levels: LevelId[];
  customParts: CustomPart[];
  settings: GroupSettings;
  theoryChaptersDone: number[];
  weeks: LessonWeek[];
}

export interface RootState {
  activeGroupId: string;
  groups: LessonGroup[];
}

export interface ExamPartStat {
  part: ExamPartDef;
  protocolsByLevel: Array<{
    levelId: LevelId;
    shortName: string;
    name: string;
    attire: string;
    protocol: string;
    mainDrill: string;
    subdeel: ExamPartDef["subdeel"];
    oefenvorm: ExamPartDef["oefenvorm"];
  }>;
  priority: PriorityKey;
  priorityMeta: { id: PriorityKey; label: string; shortLabel: string; weight: number };
  target: number;
  executedCount: number;
  plannedCount: number;
  lastExecutedDate: string | null;
  lastExecutedWeek: number | string | null;
  lastPlannedDate: string | null;
  activeCount: number;
  totalScheduled: number;
  norm: number;
  level: "red" | "orange" | "green";
  statusLabel: string;
}

export interface SeasonStats {
  norm: number;
  includePlanned: boolean;
  list: ExamPartStat[];
  requiredCount: number;
  totalLessons: number;
  executedLessons: number;
  plannedLessons: number;
  unscheduledLessons: number;
  coverageExecutedPct: number;
  coverageScheduledPct: number;
  partsOnNormExecuted: number;
  partsOnNormScheduled: number;
}
