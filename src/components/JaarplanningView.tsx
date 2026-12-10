import React, { useState } from "react";
import { LEVEL_META, PERIOD_INFO, PRIORITY_META, PRIORITY_ORDER } from "../data/protocols";
import { LessonGroup, LessonWeek, PriorityKey, SeasonStats } from "../types";
import {
  formatDateNL,
  getIsoWeekNumber,
  getPeriodForLesson,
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

interface JaarplanningViewProps {
  group: LessonGroup;
  stats: SeasonStats;
  onOpenWeek: (weekId: string) => void;
  onOpenSeasonWizard: () => void;
  onAddWeek: () => void;
  onExportCsv: () => void;
  onPrintYearPlan: () => void;
  onGenerateSeason: () => void;
  onChangeClothingStartDate: (date: string) => void;
  onChangePriority: (partId: number, prio: PriorityKey) => void;
  onResetPriorities: () => void;
  onGotoSettings: () => void;
}

export const JaarplanningView: React.FC<JaarplanningViewProps> = ({
  group,
  stats,
  onOpenWeek,
  onOpenSeasonWizard,
  onAddWeek,
  onExportCsv,
  onPrintYearPlan,
  onGenerateSeason,
  onChangeClothingStartDate,
  onChangePriority,
  onResetPriorities,
  onGotoSettings,
}) => {
  const [statusFilter, setStatusFilter] = useState<"alle" | "gegenereerd" | "gecontroleerd">("alle");
  const [periodFilter, setPeriodFilter] = useState<string>("alle");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [priorityPanelOpen, setPriorityPanelOpen] = useState<boolean>(true);
  const [expiredOpen, setExpiredOpen] = useState<boolean>(false);

  const levels = normalizeLevels(group.levels);
  const primaryMeta = LEVEL_META[getPrimaryLevelId(levels)];
  const sorted = sortWeeksChronologically(group.weeks);
  const clothingDate = getClothingStartDate(group);
  const swimwearLessonCount = sorted.filter((w) => !isLessonClothed(w, group)).length;
  const clothedLessonCount = sorted.length - swimwearLessonCount;
  const q = searchQuery.trim().toLowerCase();

  const filtered = sorted.filter((w) => {
    const idx = sorted.findIndex((item) => item.id === w.id);
    if (statusFilter !== "alle" && w.status !== statusFilter) return false;
    const period = String(getPeriodForLesson(w, idx, sorted.length, group.settings));
    if (periodFilter !== "alle" && period !== periodFilter) return false;
    if (q) {
      const partNames = (w.examParts || [])
        .map((id) => (primaryMeta.parts.find((p) => p.id === id) || {}).name || "")
        .join(" ")
        .toLowerCase();
      const hay = `${w.theme} ${w.date} week ${getIsoWeekNumber(w.date)} ${partNames}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const split = splitLessonsUpcomingAndExpired(filtered);

  const renderRow = (w: LessonWeek, isHighlighted: boolean, pinLabel: string) => {
    const idx = sorted.findIndex((item) => item.id === w.id);
    const isoWeek = getIsoWeekNumber(w.date);
    const period = getPeriodForLesson(w, idx, sorted.length, group.settings);
    const clothedWeek = isLessonClothed(w, group);
    const partNames = (w.examParts || [])
      .map((id) => {
        const p = primaryMeta.parts.find((ep) => ep.id === id);
        return p ? `${p.id}. ${p.name}` : "";
      })
      .filter(Boolean);

    const lessonLevelTag =
      w.targetLevels &&
      w.targetLevels.length > 0 &&
      formatLevelsShort(w.targetLevels) !== formatLevelsShort(levels)
        ? `[${formatLevelsShort(w.targetLevels)}] `
        : "";

    const metaLine =
      partNames.length > 0
        ? lessonLevelTag + partNames.join(" · ")
        : `${lessonLevelTag}${PERIOD_INFO[period].short} · Wordt ingedeeld volgens prioriteit`;

    return (
      <tr
        key={w.id}
        onClick={() => onOpenWeek(w.id)}
        className={`cursor-pointer border-b border-slate-200 transition hover:bg-blue-50/70 ${
          isHighlighted ? "bg-blue-50/80" : ""
        }`}
      >
        <td className="px-4 py-3 tabular whitespace-nowrap">
          {isHighlighted && pinLabel ? (
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#e25718]">
              {pinLabel}
            </div>
          ) : null}
          <strong className="text-slate-900">Week {isoWeek}</strong>
          <div className="text-xs text-slate-500">
            Les {idx + 1} van {sorted.length}
          </div>
        </td>
        <td className="px-4 py-3 tabular whitespace-nowrap">
          <div className="text-slate-900">{formatDateNL(w.date)}</div>
          <div className="text-xs text-slate-500">
            {PERIOD_INFO[period].short} ·{" "}
            <span className={clothedWeek ? "font-semibold text-[#134074]" : "font-semibold text-[#e25718]"}>
              {clothedWeek ? "Met kleding" : "Zwemkleding"}
            </span>
          </div>
        </td>
        <td className="px-4 py-3">
          <div className="font-semibold text-slate-900">
            {w.theme || "Nog geen lesthema ingesteld"}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">{metaLine}</div>
        </td>
        <td className="px-4 py-3 whitespace-nowrap">
          <span
            className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
              isLessonChecked(w.status) ? "text-green-700" : "text-[#e25718]"
            }`}
          >
            {getStatusLabel(w.status)}
            {isLessonChecked(w.status) ? (
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-green-300 bg-green-100 text-[11px] font-extrabold text-green-700">
                ✓
              </span>
            ) : null}
          </span>
        </td>
        <td className="px-4 py-3 text-right whitespace-nowrap">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenWeek(w.id);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            Open leskaart
          </button>
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {group.name} · {group.settings.seasonName}
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular">
            {group.settings.brigadeName} · {formatLevelsFull(levels)} ·{" "}
            {formatDateNL(group.settings.startDate)} t/m {formatDateNL(group.settings.endDate)} (
            {stats.totalLessons} lessen)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSeasonWizard}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 hover:bg-slate-50"
          >
            Lesseizoen aanpassen
          </button>
          <button
            type="button"
            onClick={onGotoSettings}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 hover:bg-slate-50"
          >
            Instellingen
          </button>
          <button
            type="button"
            onClick={onAddWeek}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 hover:bg-slate-50"
          >
            + Les toevoegen
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 hover:bg-slate-50"
          >
            Exporteer CSV
          </button>
          <button
            type="button"
            onClick={onPrintYearPlan}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 hover:bg-slate-50"
          >
            Print jaarplanning
          </button>
          <button
            type="button"
            onClick={onGenerateSeason}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-[#e25718] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#f26522]"
          >
            Genereer seizoen
          </button>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Totaal aantal lessen</div>
          <div className="mt-1 text-3xl font-bold text-slate-900 tabular">{stats.totalLessons}</div>
          <div className="mt-1 text-xs text-slate-500 tabular">
            {stats.unscheduledLessons} nog niet gegenereerd
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Leskaarten gegenereerd</div>
          <div className="mt-1 text-3xl font-bold text-[#e25718] tabular">
            {stats.plannedLessons}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {formatLevelsShort(levels)} · klaar om na te lopen
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Leskaarten gecontroleerd</div>
          <div className="mt-1 text-3xl font-bold text-green-700 tabular">
            {stats.executedLessons}
          </div>
          <div className="mt-1 text-xs text-slate-500">Nagelopen en akkoord</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Dekking examenstof</div>
          <div className="mt-1 text-3xl font-bold text-slate-900 tabular">
            {stats.coverageExecutedPct}%
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular">
            {stats.coverageScheduledPct}% incl. gegenereerd ({stats.partsOnNormScheduled}/
            {stats.requiredCount} op doel)
          </div>
        </div>
      </div>

      {/* Prioriteiten & Kledingplanning */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Prioriteiten &amp; kledingplanning (automatische jaarverdeling)
            </h2>
            <p className="text-xs text-slate-500">
              Kies per exameneis het belang en vanaf wanneer er met kleding gezwommen wordt.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPriorityPanelOpen((v) => !v)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {priorityPanelOpen ? "Verberg instellingen" : "Toon prioriteiten"}
          </button>
        </div>

        {priorityPanelOpen && (
          <div className="p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-semibold text-slate-700" htmlFor="jp-clothing-date">
                  Met kleding zwemmen vanaf:
                </label>
                <input
                  id="jp-clothing-date"
                  type="date"
                  value={clothingDate}
                  onChange={(e) => onChangeClothingStartDate(e.target.value || group.settings.startDate)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => onChangeClothingStartDate(group.settings.startDate)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Direct vanaf start seizoen
                </button>
                <span className="text-xs text-slate-500 tabular">
                  {swimwearLessonCount} lessen in zwemkleding · {clothedLessonCount} lessen met kleding
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onResetPriorities}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Alles op Belangrijk
                </button>
                <button
                  type="button"
                  onClick={onGenerateSeason}
                  className="rounded-lg bg-[#e25718] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#f26522]"
                >
                  Maak eerlijke verdeling &amp; plan seizoen
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
              {stats.list.map((item) => (
                <div
                  key={item.part.id}
                  className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        {item.part.id}. {item.part.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        Exameneis: {item.part.attire}
                      </div>
                    </div>
                    <div className="text-xs font-bold text-slate-800 tabular whitespace-nowrap">
                      Doel: {item.norm}×
                    </div>
                  </div>
                  <div className="grid grid-cols-3 overflow-hidden rounded-md border border-slate-300 bg-white">
                    {PRIORITY_ORDER.map((pKey) => {
                      const active = item.priority === pKey;
                      const activeCls = active
                        ? pKey === "meest"
                          ? "bg-[#e25718] text-white"
                          : pKey === "belangrijk"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-slate-200 text-slate-900"
                        : "text-slate-600 hover:bg-slate-50";
                      return (
                        <button
                          key={pKey}
                          type="button"
                          onClick={() => onChangePriority(item.part.id, pKey)}
                          className={`border-r border-slate-200 py-1 text-[11px] font-semibold last:border-r-0 ${activeCls}`}
                          aria-pressed={active}
                        >
                          {PRIORITY_META[pKey].shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center rounded-lg bg-slate-100 p-1">
            {(["alle", "gegenereerd", "gecontroleerd"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                aria-pressed={statusFilter === st}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                  statusFilter === st
                    ? "bg-white text-[#e25718] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {st === "alle" ? "Alle" : st === "gegenereerd" ? "Gegenereerd" : "Gecontroleerd"}
              </button>
            ))}
          </div>

          <select
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value)}
            aria-label="Filter op periode"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
          >
            <option value="alle">Alle periodes</option>
            <option value="1">Periode 1 (onderdelen 1 t/m 5 gekleed)</option>
            <option value="2">Periode 2 (onderdelen 6 t/m 9)</option>
            <option value="3">Periode 3 (onderdelen 10 t/m 13)</option>
            <option value="4">Periode 4 (Examentraining &amp; herhaling)</option>
          </select>
        </div>

        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Zoek op week, thema of onderdeel..."
          aria-label="Zoek trainingslessen"
          className="min-w-[220px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-base font-bold text-slate-900">
            Aankomende &amp; actuele trainingen ({split.upcoming.length})
          </h2>
          <span className="text-xs text-slate-500">
            Huidige week of eerstvolgende training staat bovenaan
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                <th className="px-4 py-2.5">Week / les</th>
                <th className="px-4 py-2.5">Datum</th>
                <th className="px-4 py-2.5">Thema van de les &amp; examenonderdelen</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actie</th>
              </tr>
            </thead>
            <tbody>
              {split.upcoming.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-500">
                    {split.expired.length > 0
                      ? "Alle lessen binnen dit filter zijn al geweest en staan onderaan bij Verlopen trainingen."
                      : "Geen trainingslessen gevonden. Maak een lesseizoen aan om lessen in te plannen."}
                  </td>
                </tr>
              ) : (
                split.upcoming.map((w) =>
                  renderRow(w, w.id === split.highlightedId, split.highlightLabel)
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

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
            <div className="overflow-x-auto border-t border-slate-200">
              <table className="w-full border-collapse text-left text-sm">
                <tbody>{split.expired.map((w) => renderRow(w, false, ""))}</tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
