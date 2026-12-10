import React from "react";
import { EXAM_SUBITEMS_BY_LEVEL, LEVEL_META } from "../data/protocols";
import { LessonGroup, SeasonStats } from "../types";
import {
  addDays,
  formatDateNL,
  formatShortDayMonth,
  getIsoWeekNumber,
  getTodayIsoDate,
  getVacationLessonDates,
  isDateInVacations,
  isScheduledDay,
  normalizeVacations,
  sortWeeksChronologically,
  splitLessonsUpcomingAndExpired,
} from "../utils/dates";
import {
  formatLevelsFull,
  formatLevelsShort,
  getClothingStartDate,
  getPrimaryLevelId,
  getStatusLabel,
  isLessonChecked,
  isLessonClothed,
  normalizeLevels,
} from "../utils/planner";

interface DashboardViewProps {
  group: LessonGroup;
  stats: SeasonStats;
  onOpenSeasonWizard: () => void;
  onOpenWeek: (weekId: string) => void;
  onToggleMatrixPart: (weekId: string, partId: number) => void;
  onToggleCustomPart: (weekId: string, customPartId: string) => void;
  onUpdateMeta: (patch: { trainers?: string; startTime?: string; durationMinutes?: number }) => void;
  onOpenTrainingVanDeWeek: () => void;
  onPrintMatrix: () => void;
  onExportExcel: () => void;
  onClearPlanning: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  group,
  stats,
  onOpenSeasonWizard,
  onOpenWeek,
  onToggleMatrixPart,
  onToggleCustomPart,
  onUpdateMeta,
  onOpenTrainingVanDeWeek,
  onPrintMatrix,
  onExportExcel,
  onClearPlanning,
}) => {
  const levels = normalizeLevels(group.levels);
  const primaryLevelId = getPrimaryLevelId(levels);
  const primaryMeta = LEVEL_META[primaryLevelId];
  const subMap = EXAM_SUBITEMS_BY_LEVEL[primaryLevelId] || EXAM_SUBITEMS_BY_LEVEL.ls1;
  const clothingDate = getClothingStartDate(group);
  const sorted = sortWeeksChronologically(group.weeks);
  const split = splitLessonsUpcomingAndExpired(sorted);
  const vacations = normalizeVacations(group.settings.vacations);
  const weekday = group.settings.lessonWeekday ?? 5;
  const examDate = group.settings.examDate || "";

  type TimelineSlot = {
    id: string;
    date: string;
    status: "gegenereerd" | "gecontroleerd";
    examParts: number[];
    customParts: string[];
    isVacationSlot?: boolean;
    vacationLabel?: string;
    isExamSlot?: boolean;
  };

  const timelineWeeks: TimelineSlot[] = sorted.map((w) => ({
    id: w.id,
    date: w.date,
    status: w.status,
    examParts: w.examParts || [],
    customParts: w.customParts || [],
  }));

  if (vacations.length > 0) {
    const firstDate = group.settings.startDate || sorted[0]?.date || "";
    const lastDate =
      group.settings.endDate || sorted[sorted.length - 1]?.date || firstDate;
    if (firstDate && lastDate) {
      vacations.forEach((vacation) => {
        const vacationEnd = vacation.end || vacation.start;
        const firstVacationDate = vacation.start < firstDate ? firstDate : vacation.start;
        const finalDate = vacationEnd > lastDate ? lastDate : vacationEnd;
        let cursor = firstVacationDate;
        let guard = 0;
        while (cursor <= finalDate && guard < 400) {
          if (isScheduledDay(cursor, weekday) && !sorted.some((w) => w.date === cursor)) {
            timelineWeeks.push({
              id: `vacation-slot-${cursor}`,
              date: cursor,
              status: "gegenereerd",
              examParts: [],
              customParts: [],
              isVacationSlot: true,
              vacationLabel: vacation.label || "Vakantie",
            });
          }
          cursor = addDays(cursor, 1);
          guard++;
        }
      });
    }
  }

  if (examDate && !timelineWeeks.some((w) => w.date === examDate)) {
    timelineWeeks.push({
      id: `exam-slot-${examDate}`,
      date: examDate,
      status: "gegenereerd",
      examParts: [],
      customParts: [],
      isExamSlot: true,
    });
  }

  timelineWeeks.sort((a, b) => a.date.localeCompare(b.date));

  const goalPct = stats.coverageScheduledPct;
  const goalDone = goalPct >= 100;
  const goalTextColor = goalDone
    ? "text-green-700"
    : goalPct >= 70
    ? "text-amber-700"
    : "text-red-700";
  const goalBarColor = goalDone
    ? "bg-green-600"
    : goalPct >= 70
    ? "bg-amber-500"
    : "bg-red-600";
  const goalLabel = goalDone
    ? "Doel behaald"
    : goalPct >= 70
    ? "Bijna op doel"
    : "Doel nog niet behaald";

  const todayIso = getTodayIsoDate();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {group.name} · Seizoensoverzicht
          </h1>
          <p className="text-sm text-slate-600 tabular">
            {formatDateNL(group.settings.startDate)} t/m {formatDateNL(group.settings.endDate)} ·{" "}
            {sorted.length} trainingslessen
            {vacations.length > 0 ? ` · ${vacations.length} vakantieperiodes overgeslagen` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onOpenTrainingVanDeWeek}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 transition hover:bg-slate-50"
          >
            Training van de week
          </button>
          <button
            type="button"
            onClick={onPrintMatrix}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 transition hover:bg-slate-50"
          >
            Print seizoentabel
          </button>
          <button
            type="button"
            onClick={onExportExcel}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 transition hover:bg-slate-50"
          >
            Exporteer Excel
          </button>
          <button
            type="button"
            onClick={onOpenSeasonWizard}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-[#e25718] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition hover:bg-[#f26522]"
          >
            Lesseizoen aanmaken
          </button>
          <button
            type="button"
            onClick={onClearPlanning}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 whitespace-nowrap shrink-0 transition hover:bg-slate-50"
          >
            Planning leegmaken
          </button>
        </div>
      </div>

      {/* Doeldekking */}
      <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-slate-500">Doeldekking examenstof</div>
            <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
              <span className={`text-2xl font-bold tabular ${goalTextColor}`}>{goalPct}%</span>
              <span className="text-xs text-slate-500 tabular">
                {stats.partsOnNormScheduled}/{stats.requiredCount} onderdelen op doel · gegenereerd + gecontroleerd
              </span>
            </div>
          </div>

          <div className="min-w-[240px] max-w-lg flex-1">
            <div className={`mb-1.5 flex justify-between gap-2 text-xs font-bold ${goalTextColor}`}>
              <span>{goalLabel}</span>
              <span className="tabular">{stats.coverageExecutedPct}% gecontroleerd</span>
            </div>
            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
              role="progressbar"
              aria-label="Doeldekking examenstof"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={goalPct}
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${goalBarColor}`}
                style={{ width: `${Math.min(100, goalPct)}%` }}
              />
            </div>
            <div className="mt-1.5 text-xs text-slate-500 tabular">
              {stats.coverageExecutedPct}% van de examenstof is al gecontroleerd ({stats.executedLessons}/
              {stats.totalLessons} leskaarten nagelopen).
            </div>
          </div>
        </div>
      </div>

      {/* Vakanties overzicht (clean unboxed metadata) */}
      <div className="rounded-xl border border-slate-200 bg-white px-5 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-slate-700">
            <strong className="font-bold text-slate-900">Vakanties (geen les):</strong>{" "}
            {vacations.length === 0 ? (
              <span className="text-slate-500">
                Geen vakanties ingesteld. Stel startdatum, einddatum en vakanties in via Lesseizoen aanmaken of Instellingen.
              </span>
            ) : (
              <span className="text-slate-600">
                {vacations.map((v, i) => {
                  const lessonDates = getVacationLessonDates(v, weekday);
                  const isActive = lessonDates.includes(todayIso);
                  const range =
                    lessonDates.length > 0
                      ? lessonDates.map(formatDateNL).join(", ")
                      : `${formatDateNL(v.start)} t/m ${formatDateNL(v.end)}`;
                  return (
                    <React.Fragment key={`${v.start}-${i}`}>
                      {i > 0 ? <span className="mx-2 text-slate-300">·</span> : null}
                      <span className={isActive ? "font-semibold text-green-700" : "text-slate-700"}>
                        <strong className="font-semibold">{v.label || "Vakantie"}</strong>{" "}
                        <span className="tabular text-slate-500">({range})</span>
                      </span>
                    </React.Fragment>
                  );
                })}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onOpenSeasonWizard}
            className="text-xs font-semibold text-[#e25718] hover:underline whitespace-nowrap shrink-0"
          >
            Datums &amp; vakanties wijzigen
          </button>
        </div>
      </div>

      {/* Seizoensmatrix Overzicht */}
      <div className="matrix-panel overflow-hidden rounded-xl border border-slate-400 bg-white shadow-sm">
        <div className="grid grid-cols-1 border-b border-slate-600 bg-white md:grid-cols-[346px_1fr]">
          <div className="flex flex-col border-b border-slate-600 md:border-r-2 md:border-b-0 md:border-slate-700">
            <div className="flex items-center justify-between gap-2 border-b-2 border-slate-900 bg-white px-3 py-2.5">
              <span className="text-base font-extrabold tracking-tight text-slate-900">
                {group.settings.seasonName}
              </span>
              <span className="text-sm font-extrabold text-slate-900 whitespace-nowrap">
                {formatLevelsShort(levels)}
              </span>
            </div>
            <div className="border-b border-slate-600 bg-[#e89c54] px-3 py-1 text-xs font-bold text-slate-900">
              Trainers:
            </div>
            <div className="flex flex-1 items-center bg-white px-2.5 py-1.5">
              <input
                type="text"
                className="w-full rounded border border-transparent bg-transparent px-1.5 py-1 text-sm italic text-slate-900 hover:border-slate-300 hover:bg-slate-50 focus:border-blue-600 focus:bg-white focus:not-italic focus:outline-none"
                value={group.settings.trainers || ""}
                onChange={(e) => onUpdateMeta({ trainers: e.target.value })}
                placeholder="Vul namen trainers in (bijv. Kim, Bram)"
                aria-label="Trainers"
              />
            </div>
          </div>

          <div className="flex flex-col justify-center gap-1.5 px-3.5 py-2.5 text-sm text-slate-900">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-1.5">
                <span>Start:</span>
                <input
                  type="text"
                  className="w-16 rounded border border-transparent bg-transparent px-1.5 py-0.5 font-semibold tabular hover:border-slate-300 hover:bg-slate-50 focus:border-blue-600 focus:bg-white focus:outline-none"
                  value={group.settings.startTime || "19:00"}
                  onChange={(e) => onUpdateMeta({ startTime: e.target.value })}
                  aria-label="Starttijd training"
                />
              </label>

              <label className="inline-flex items-center gap-1.5">
                <span>Duur:</span>
                <input
                  type="number"
                  min={15}
                  max={240}
                  className="w-14 rounded border border-transparent bg-transparent px-1.5 py-0.5 font-semibold tabular hover:border-slate-300 hover:bg-slate-50 focus:border-blue-600 focus:bg-white focus:outline-none"
                  value={group.settings.durationMinutes || 60}
                  onChange={(e) =>
                    onUpdateMeta({
                      durationMinutes: Math.max(15, Math.min(240, Number(e.target.value) || 60)),
                    })
                  }
                  aria-label="Duur van de training in minuten"
                />
                <span>minuten</span>
              </label>

              <span className="font-semibold text-red-800 tabular">
                Examen: {examDate ? formatDateNL(examDate) : "nog niet ingesteld"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3.5 w-3.5 rounded-xs border border-green-400 bg-green-200" />
                Vakantie
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3.5 w-3.5 rounded-xs border border-red-600 bg-red-200" />
                Examen
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3.5 w-3.5 border border-slate-400 bg-[#fef08a]" />
                Vanaf {formatDateNL(clothingDate)} met burgerkleding
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3.5 w-3.5 rounded-xs border border-orange-500 bg-[#fff1e6]" />
                Onderdeel haalt doel nog niet
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3.5 w-3.5 rounded-xs border border-green-500 bg-[#f0fdf4]" />
                Onderdeel op doel
              </span>
            </div>
          </div>
        </div>

        {timelineWeeks.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              Er staan nog geen trainingen in dit seizoen.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Maak een lesseizoen aan met startdatum, einddatum en vakanties om automatisch het juiste aantal lessen te genereren.
            </p>
            <button
              type="button"
              onClick={onOpenSeasonWizard}
              className="mt-4 inline-flex items-center justify-center rounded-lg bg-[#e25718] px-4 py-2 text-sm font-semibold text-white hover:bg-[#f26522]"
            >
              Lesseizoen aanmaken
            </button>
          </div>
        ) : (
          <div className="matrix-scroll">
            <table className="matrix-table" aria-label={`Overzicht trainingen ${group.name}`}>
              <thead>
                <tr>
                  <th className="matrix-col-num">#</th>
                  <th className="matrix-col-desc">
                    Examenonderdeel ({formatLevelsFull(levels)})
                  </th>
                  {timelineWeeks.map((w, idx) => {
                    const isoWeek = getIsoWeekNumber(w.date);
                    const isCurrent = w.id === split.highlightedId;
                    const isVacation = isDateInVacations(w.date, vacations, weekday);
                    const isExam = Boolean(examDate && w.date === examDate);
                    const headerClasses = ["matrix-date-th"];
                    if (isCurrent) headerClasses.push("is-current-col");
                    if (isVacation) headerClasses.push("is-vacation-col");
                    if (isExam) headerClasses.push("is-exam-col");
                    const blocked = Boolean(w.isVacationSlot || isExam);

                    return (
                      <th key={w.id} className={headerClasses.join(" ")}>
                        {blocked ? (
                          <span
                            className="matrix-date-slant"
                            title={
                              isExam
                                ? "Examen — geen les ingepland"
                                : `${w.vacationLabel || "Vakantie"} — geen les ingepland`
                            }
                          >
                            <span className="matrix-date-text tabular">
                              {formatShortDayMonth(w.date)}
                              <br />
                              W{isoWeek}
                              <br />
                              <small>{isExam ? "EXAMEN" : "VAK"}</small>
                            </span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="matrix-date-slant"
                            onClick={() => onOpenWeek(w.id)}
                            title={`Les ${idx + 1} · Week ${isoWeek} (${formatDateNL(w.date)}) · ${getStatusLabel(
                              w.status
                            )} — Klik om leskaart te openen`}
                          >
                            <span className="matrix-date-text tabular">
                              {formatShortDayMonth(w.date)}
                              <br />
                              W{isoWeek}
                            </span>
                          </button>
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {primaryMeta.parts.map((part) => {
                  const subItems = subMap[part.id] || [];
                  const letters = ["a", "b", "c", "d", "e", "f", "g"];
                  const partStat = stats.list.find((item) => item.part.id === part.id);
                  const norm = partStat ? partStat.norm : 0;
                  const onTargetCount = partStat ? partStat.totalScheduled : 0;
                  const isBelowTarget = norm > 0 && onTargetCount < norm;
                  const isOnTarget = norm > 0 && onTargetCount >= norm;
                  const rowStatusClass = isBelowTarget
                    ? "is-below-target-row"
                    : isOnTarget
                    ? "is-on-target-row"
                    : "";

                  return (
                    <React.Fragment key={part.id}>
                      <tr className={`matrix-part-row ${rowStatusClass}`}>
                        <td className="matrix-col-num tabular">{part.id}</td>
                        <td className="matrix-col-desc">
                          <span>{part.name}</span>
                          {norm > 0 && (
                            <span
                              className={`ml-2 text-xs font-bold tabular ${
                                isBelowTarget ? "text-orange-800" : "text-green-700"
                              }`}
                              title="Aantal ingeplande/gecontroleerde keren vs doel"
                            >
                              {onTargetCount}/{norm}×
                            </span>
                          )}
                        </td>
                        {timelineWeeks.map((w) => {
                          const hasPart = w.examParts.includes(part.id);
                          const clothed = isLessonClothed(w, group);
                          const examCell = Boolean(examDate && w.date === examDate);
                          const blocked = Boolean(w.isVacationSlot || examCell);
                          const classes = ["matrix-cell"];
                          if (!blocked) classes.push("is-clickable");
                          if (clothed && !examCell) classes.push("is-clothed-col");
                          if (isDateInVacations(w.date, vacations, weekday)) classes.push("is-vacation-col");
                          if (examCell) classes.push("is-exam-col");
                          if (hasPart && !examCell) {
                            classes.push(
                              isLessonChecked(w.status)
                                ? "is-active-uitgevoerd"
                                : "is-active-gepland"
                            );
                          }
                          return (
                            <td
                              key={`${part.id}-${w.id}`}
                              className={classes.join(" ")}
                              onClick={() => {
                                if (!blocked) onToggleMatrixPart(w.id, part.id);
                              }}
                              title={`${part.id}. ${part.name} — ${formatShortDayMonth(w.date)}`}
                            >
                              {hasPart && !examCell ? "✓" : ""}
                            </td>
                          );
                        })}
                      </tr>

                      {subItems.map((label, sIdx) => {
                        const letter = letters[sIdx] || String(sIdx + 1);
                        return (
                          <tr key={`${part.id}-${letter}`} className="matrix-sub-row">
                            <td className="matrix-col-num">{letter}</td>
                            <td className="matrix-col-desc">{label}</td>
                            {timelineWeeks.map((w) => {
                              const hasPart = w.examParts.includes(part.id);
                              const clothed = isLessonClothed(w, group);
                              const examCell = Boolean(examDate && w.date === examDate);
                              const blocked = Boolean(w.isVacationSlot || examCell);
                              const classes = ["matrix-cell"];
                              if (!blocked) classes.push("is-clickable");
                              if (clothed && !examCell) classes.push("is-clothed-col");
                              if (isDateInVacations(w.date, vacations, weekday))
                                classes.push("is-vacation-col");
                              if (examCell) classes.push("is-exam-col");
                              if (hasPart && !examCell) {
                                classes.push(
                                  isLessonChecked(w.status)
                                    ? "is-sub-active-uitgevoerd"
                                    : "is-sub-active-gepland"
                                );
                              }
                              return (
                                <td
                                  key={`${part.id}-${letter}-${w.id}`}
                                  className={classes.join(" ")}
                                  onClick={() => {
                                    if (!blocked) onToggleMatrixPart(w.id, part.id);
                                  }}
                                />
                              );
                            })}
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  );
                })}

                {(group.customParts || []).map((part, idx) => (
                  <tr key={part.id} className="matrix-part-row">
                    <td className="matrix-col-num">E{idx + 1}</td>
                    <td className="matrix-col-desc">
                      {part.name} <span className="text-[11px] font-normal text-slate-500">(eigen)</span>
                    </td>
                    {timelineWeeks.map((w) => {
                      const hasPart = w.customParts.includes(part.id);
                      const examCell = Boolean(examDate && w.date === examDate);
                      const blocked = Boolean(w.isVacationSlot || examCell);
                      const classes = ["matrix-cell"];
                      if (!blocked) classes.push("is-clickable");
                      if (isLessonClothed(w, group) && !examCell) classes.push("is-clothed-col");
                      if (isDateInVacations(w.date, vacations, weekday)) classes.push("is-vacation-col");
                      if (examCell) classes.push("is-exam-col");
                      if (hasPart && !examCell) {
                        classes.push(
                          isLessonChecked(w.status) ? "is-active-uitgevoerd" : "is-active-gepland"
                        );
                      }
                      return (
                        <td
                          key={`${part.id}-${w.id}`}
                          className={classes.join(" ")}
                          onClick={() => {
                            if (!blocked) onToggleCustomPart(w.id, part.id);
                          }}
                        >
                          {hasPart && !examCell ? "✓" : ""}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
