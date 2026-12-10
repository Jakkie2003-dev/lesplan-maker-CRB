import React, { useState } from "react";
import { LEVEL_META } from "../data/protocols";
import { LessonGroup, LessonWeek } from "../types";
import {
  computeSeasonSchedule,
  formatDateNL,
  getIsoWeekNumber,
  sortWeeksChronologically,
  splitLessonsUpcomingAndExpired,
  WEEKDAY_NAMES,
} from "../utils/dates";
import {
  formatLevelsFull,
  formatLevelsShort,
  getPrimaryLevelId,
  getStatusLabel,
  isLessonChecked,
  isLessonClothed,
  normalizeLevels,
} from "../utils/planner";

interface TrainingenViewProps {
  group: LessonGroup;
  onOpenWeek: (weekId: string) => void;
  onOpenSeasonWizard: () => void;
  onPrintAllLessons: () => void;
  onGenerateSeason: () => void;
  onGenerateNextTraining: () => void;
}

export const TrainingenView: React.FC<TrainingenViewProps> = ({
  group,
  onOpenWeek,
  onOpenSeasonWizard,
  onPrintAllLessons,
  onGenerateSeason,
  onGenerateNextTraining,
}) => {
  const [trainingFilter, setTrainingFilter] = useState<"alle" | "gegenereerd" | "gecontroleerd">("alle");
  const [expiredOpen, setExpiredOpen] = useState<boolean>(false);

  const levels = normalizeLevels(group.levels);
  const primaryMeta = LEVEL_META[getPrimaryLevelId(levels)];
  const sorted = sortWeeksChronologically(group.weeks);
  const filtered = sorted.filter((w) => {
    if (trainingFilter === "alle") return true;
    return w.status === trainingFilter;
  });
  const split = splitLessonsUpcomingAndExpired(filtered);

  const expectedSchedule = computeSeasonSchedule(
    group.settings.startDate,
    group.settings.endDate,
    group.settings.vacations || [],
    group.settings.examDate || "",
    group.settings.lessonWeekday ?? 5
  );
  const weekdayLabel = WEEKDAY_NAMES[group.settings.lessonWeekday ?? 5] || "vrijdag";
  const emptyLessonsCount = sorted.filter((w) => (w.examParts || []).length === 0).length;

  const renderCard = (w: LessonWeek, isHighlighted: boolean, pinLabel: string) => {
    const idx = sorted.findIndex((item) => item.id === w.id);
    const isoWeek = getIsoWeekNumber(w.date);
    const clothedWeek = isLessonClothed(w, group);
    const lessonLevels =
      w.targetLevels && w.targetLevels.length > 0 ? normalizeLevels(w.targetLevels) : levels;
    const partNames = (w.examParts || [])
      .map((id) => (primaryMeta.parts.find((p) => p.id === id) || {}).name)
      .filter(Boolean);

    const extraText = w.extra?.conditie || w.extra?.herhalingen || "Nog in te vullen";
    const eindspelText = w.eindspel || "Naar eigen invulling";

    return (
      <article
        key={w.id}
        onClick={() => onOpenWeek(w.id)}
        className={`flex cursor-pointer flex-col justify-between gap-3.5 rounded-xl border p-5 transition hover:-translate-y-0.5 hover:border-[#f26522] ${
          isHighlighted
            ? "border-[#f26522] bg-orange-50/30"
            : "border-slate-200 bg-white"
        }`}
      >
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 tabular">
            {isHighlighted && pinLabel ? (
              <span className="font-bold uppercase tracking-wide text-[#e25718]">{pinLabel} ·</span>
            ) : null}
            <span>
              Les {idx + 1} · Wk {isoWeek}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatDateNL(w.date)}</span>
            <span aria-hidden="true">·</span>
            <span className={clothedWeek ? "font-semibold text-[#134074]" : "font-semibold text-[#e25718]"}>
              {clothedWeek ? "Met kleding" : "Zwemkleding"}
            </span>
          </div>
          <h3 className="mt-1.5 text-base font-bold leading-snug text-slate-900">
            {w.theme || "Nog geen lesthema"}
          </h3>
        </div>

        <ul className="space-y-1 text-xs text-slate-600">
          <li>
            <strong className="text-slate-800">Inzwemmen:</strong> {(w.warmup || []).length}{" "}
            onderdelen ({formatLevelsShort(lessonLevels)})
          </li>
          <li>
            <strong className="text-slate-800">Hoofdonderdeel:</strong>{" "}
            {partNames.length > 0 ? partNames.join(", ") : "Nog geen geselecteerd"}
          </li>
          <li>
            <strong className="text-slate-800">Extra onderdelen:</strong>{" "}
            {extraText.slice(0, 72)}
            {extraText.length > 72 ? "…" : ""}
          </li>
          <li>
            <strong className="text-slate-800">Eindspel:</strong> {eindspelText.slice(0, 72)}
            {eindspelText.length > 72 ? "…" : ""}
          </li>
        </ul>

        <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-3">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
              isLessonChecked(w.status) ? "text-green-700" : "text-[#e25718]"
            }`}
          >
            {getStatusLabel(w.status)}
            {isLessonChecked(w.status) ? (
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-green-300 bg-green-100 text-[10px] font-extrabold text-green-700">
                ✓
              </span>
            ) : null}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenWeek(w.id);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            Bewerk leskaart
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {group.name} · Trainingen &amp; Leskaarten
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular">
            {sorted.length} leskaarten ({formatLevelsFull(levels)}) ·{" "}
            {formatDateNL(group.settings.startDate)} t/m {formatDateNL(group.settings.endDate)} ·{" "}
            elke {weekdayLabel}
            {expectedSchedule.skippedVacationDates.length > 0
              ? ` · ${expectedSchedule.skippedVacationDates.length} vakantiedagen overgeslagen`
              : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSeasonWizard}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 hover:bg-slate-50"
          >
            Lesseizoen instellen
          </button>
          <button
            type="button"
            onClick={onPrintAllLessons}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 hover:bg-slate-50"
          >
            Print alle leskaarten
          </button>
          <button
            type="button"
            onClick={onGenerateSeason}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 hover:bg-slate-50"
          >
            Herverdeel alle {sorted.length} lessen
          </button>
          <button
            type="button"
            onClick={onGenerateNextTraining}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-[#e25718] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#f26522]"
          >
            Genereer training
          </button>
        </div>
      </div>

      {emptyLessonsCount > 0 && sorted.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-900">
          <span>
            Er staan nog <strong className="tabular">{emptyLessonsCount}</strong> lege leskaarten in dit seizoen van{" "}
            <strong className="tabular">{sorted.length}</strong> lessen.
          </span>
          <button
            type="button"
            onClick={onGenerateSeason}
            className="rounded-lg bg-[#e25718] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#f26522]"
          >
            Vul alle {sorted.length} trainingen automatisch
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="inline-flex items-center rounded-lg bg-slate-100 p-1">
          {(["alle", "gegenereerd", "gecontroleerd"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setTrainingFilter(st)}
              aria-pressed={trainingFilter === st}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                trainingFilter === st
                  ? "bg-white text-[#e25718] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {st === "alle"
                ? `Alle (${sorted.length})`
                : st === "gegenereerd"
                ? "Gegenereerd"
                : "Gecontroleerd"}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500">
          Actuele week bovenaan · Verlopen weken onderaan
        </span>
      </div>

      {split.upcoming.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500">
          {split.expired.length > 0 ? (
            "Geen toekomstige trainingen binnen dit filter; bekijk Verlopen trainingen onderaan."
          ) : (
            <div className="space-y-3">
              <p>Er zijn nog geen trainingen gegenereerd voor dit seizoen.</p>
              <button
                type="button"
                onClick={onOpenSeasonWizard}
                className="inline-flex items-center justify-center rounded-lg bg-[#e25718] px-4 py-2 text-sm font-semibold text-white hover:bg-[#f26522]"
              >
                Lesseizoen aanmaken &amp; lessen genereren
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {split.upcoming.map((w) =>
            renderCard(w, w.id === split.highlightedId, split.highlightLabel)
          )}
        </div>
      )}

      {split.expired.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => setExpiredOpen((v) => !v)}
            className="flex w-full items-center justify-between bg-slate-50 px-5 py-3.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <span>
              {expiredOpen ? "▾" : "▸"} Verlopen trainingen ({split.expired.length})
            </span>
            <span className="text-xs font-normal text-slate-500">
              Weken die al geweest zijn (meest recent eerst)
            </span>
          </button>
          {expiredOpen && (
            <div className="grid grid-cols-1 gap-4 border-t border-slate-200 p-5 md:grid-cols-2 lg:grid-cols-3">
              {split.expired.map((w) => renderCard(w, false, ""))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
