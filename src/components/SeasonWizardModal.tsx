import React, { useEffect, useMemo, useState } from "react";
import { X, Plus, Trash2, Calendar } from "lucide-react";
import { LEVEL_META, LEVEL_ORDER } from "../data/protocols";
import { LessonGroup, LevelId, VacationPeriod } from "../types";
import {
  computeSeasonSchedule,
  formatDateNL,
  normalizeVacations,
  WEEKDAY_NAMES,
  WEEKDAY_OPTIONS,
} from "../utils/dates";
import { formatLevelsFull, getClothingStartDate, normalizeLevels } from "../utils/planner";

export interface SeasonWizardPayload {
  mode: "update" | "create";
  name: string;
  seasonName: string;
  levels: LevelId[];
  startDate: string;
  endDate: string;
  lessonWeekday: number;
  clothingStartDate: string;
  examDate: string;
  vacations: VacationPeriod[];
  generateTrainings: boolean;
}

interface SeasonWizardModalProps {
  open: boolean;
  initialMode: "update" | "create";
  group: LessonGroup;
  onClose: () => void;
  onConfirm: (payload: SeasonWizardPayload) => void;
}

function buildSuggestedVacations(startDate: string): VacationPeriod[] {
  const year = Number((startDate || "2026-09-04").split("-")[0]) || 2026;
  const nextYear = year + 1;
  return [
    { label: "Herfstvakantie", start: `${year}-10-17`, end: `${year}-10-25` },
    { label: "Kerstvakantie", start: `${year}-12-19`, end: `${nextYear}-01-03` },
    { label: "Voorjaarsvakantie", start: `${nextYear}-02-20`, end: `${nextYear}-02-28` },
    { label: "Meivakantie", start: `${nextYear}-04-24`, end: `${nextYear}-05-02` },
  ];
}

export const SeasonWizardModal: React.FC<SeasonWizardModalProps> = ({
  open,
  initialMode,
  group,
  onClose,
  onConfirm,
}) => {
  const [mode, setMode] = useState<"update" | "create">(initialMode);
  const [name, setName] = useState(group.name);
  const [seasonName, setSeasonName] = useState(group.settings.seasonName);
  const [levels, setLevels] = useState<LevelId[]>(normalizeLevels(group.levels));
  const [startDate, setStartDate] = useState(group.settings.startDate);
  const [endDate, setEndDate] = useState(group.settings.endDate);
  const [lessonWeekday, setLessonWeekday] = useState<number>(group.settings.lessonWeekday ?? 5);
  const [clothingStartDate, setClothingStartDate] = useState(getClothingStartDate(group));
  const [examDate, setExamDate] = useState(group.settings.examDate || "");
  const [vacations, setVacations] = useState<VacationPeriod[]>(
    normalizeVacations(group.settings.vacations)
  );

  useEffect(() => {
    if (!open) return;
    setMode(initialMode);
    if (initialMode === "create") {
      setName("");
      setSeasonName(group.settings.seasonName || "Seizoen 2026-2027");
      setLevels(["ls1"]);
      setStartDate(group.settings.startDate || "2026-09-04");
      setEndDate(group.settings.endDate || "2027-05-28");
      setLessonWeekday(group.settings.lessonWeekday ?? 5);
      setClothingStartDate(group.settings.startDate || "2026-09-04");
      setExamDate("");
      setVacations(normalizeVacations(group.settings.vacations));
    } else {
      setName(group.name);
      setSeasonName(group.settings.seasonName);
      setLevels(normalizeLevels(group.levels));
      setStartDate(group.settings.startDate);
      setEndDate(group.settings.endDate);
      setLessonWeekday(group.settings.lessonWeekday ?? 5);
      setClothingStartDate(getClothingStartDate(group));
      setExamDate(group.settings.examDate || "");
      setVacations(normalizeVacations(group.settings.vacations));
    }
  }, [open, initialMode, group]);

  const schedule = useMemo(
    () => computeSeasonSchedule(startDate, endDate, vacations, examDate, lessonWeekday),
    [startDate, endDate, vacations, examDate, lessonWeekday]
  );

  if (!open) return null;

  const toggleLevel = (lid: LevelId) => {
    if (levels.includes(lid)) {
      if (levels.length <= 1) return;
      setLevels(normalizeLevels(levels.filter((x) => x !== lid)));
    } else {
      setLevels(normalizeLevels([...levels, lid]));
    }
  };

  const weekdayName = WEEKDAY_NAMES[lessonWeekday] || "vrijdag";

  const submitWith = (generateTrainings: boolean) => {
    const cleanName = name.trim() || formatLevelsFull(levels);
    onConfirm({
      mode,
      name: cleanName,
      seasonName: seasonName.trim() || "Seizoen 2026-2027",
      levels,
      startDate,
      endDate,
      lessonWeekday,
      clothingStartDate: clothingStartDate || startDate,
      examDate,
      vacations: normalizeVacations(vacations),
      generateTrainings,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="season-wizard-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 id="season-wizard-title" className="text-lg font-bold text-slate-900">
              Lesseizoen aanmaken &amp; trainingen berekenen
            </h2>
            <p className="text-xs text-slate-500">
              Geef startdatum, einddatum en vakanties op; het exacte aantal trainingen wordt automatisch berekend.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Sluiten"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#f26522] text-white hover:bg-[#e25718]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Mode selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <span className="text-xs font-semibold text-slate-700">Toepassen op:</span>
            <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("update");
                  setName(group.name);
                  setLevels(normalizeLevels(group.levels));
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  mode === "update"
                    ? "bg-white text-[#e25718] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Huidige groep ({group.name})
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("create");
                  setName("");
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  mode === "create"
                    ? "bg-white text-[#e25718] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                + Nieuwe lesgroep
              </button>
            </div>
          </div>

          {/* Group & season basics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="sw-name">
                Naam lesgroep
              </label>
              <input
                id="sw-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={formatLevelsFull(levels)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="sw-season">
                Seizoensnaam
              </label>
              <input
                id="sw-season"
                type="text"
                value={seasonName}
                onChange={(e) => setSeasonName(e.target.value)}
                placeholder="Seizoen 2026-2027"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Opleiding(en) in dit seizoen
            </span>
            <div className="flex flex-wrap gap-2">
              {LEVEL_ORDER.map((lid) => {
                const active = levels.includes(lid);
                return (
                  <button
                    key={lid}
                    type="button"
                    onClick={() => toggleLevel(lid)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-[#f26522] bg-[#f26522] text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {LEVEL_META[lid].name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Season dates */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="sw-start">
                Startdatum seizoen
              </label>
              <input
                id="sw-start"
                type="date"
                value={startDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setStartDate(val);
                  if (!clothingStartDate || clothingStartDate < val) {
                    setClothingStartDate(val);
                  }
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="sw-end">
                Einddatum seizoen
              </label>
              <input
                id="sw-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="sw-weekday">
                Vaste lesdag
              </label>
              <select
                id="sw-weekday"
                value={lessonWeekday}
                onChange={(e) => setLessonWeekday(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {WEEKDAY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="sw-clothing">
                Met kleding zwemmen vanaf
              </label>
              <input
                id="sw-clothing"
                type="date"
                value={clothingStartDate}
                onChange={(e) => setClothingStartDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="sw-exam">
                Examendatum (optioneel — stopt lessen vóór deze datum)
              </label>
              <input
                id="sw-exam"
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          {/* Vacations */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-slate-900">Vakanties (geen les)</div>
                <p className="text-xs text-slate-600">
                  Alle lesdagen binnen onderstaande vakanties worden overgeslagen in de lesberekening.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setVacations((prev) =>
                      prev.length === 0
                        ? buildSuggestedVacations(startDate)
                        : [...prev, ...buildSuggestedVacations(startDate)]
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Voorbeeld schoolvakanties
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setVacations((prev) => [
                      ...prev,
                      { label: "", start: startDate, end: startDate },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Vakantie toevoegen
                </button>
              </div>
            </div>

            {vacations.length === 0 ? (
              <p className="text-xs text-slate-500">
                Nog geen vakanties toegevoegd. Voeg een vakantieperiode toe of klik op "Voorbeeld schoolvakanties".
              </p>
            ) : (
              <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                {vacations.map((v, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-white p-2.5 sm:grid-cols-[1.2fr_1fr_1fr_auto] sm:items-end"
                  >
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Vakantienaam
                      </label>
                      <input
                        type="text"
                        value={v.label}
                        placeholder="Bijv. Kerstvakantie"
                        onChange={(e) => {
                          const next = [...vacations];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setVacations(next);
                        }}
                        className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Start vakantie
                      </label>
                      <input
                        type="date"
                        value={v.start}
                        onChange={(e) => {
                          const next = [...vacations];
                          next[idx] = {
                            ...next[idx],
                            start: e.target.value,
                            end: next[idx].end < e.target.value ? e.target.value : next[idx].end,
                          };
                          setVacations(next);
                        }}
                        className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Einde vakantie
                      </label>
                      <input
                        type="date"
                        value={v.end || v.start}
                        onChange={(e) => {
                          const next = [...vacations];
                          next[idx] = { ...next[idx], end: e.target.value };
                          setVacations(next);
                        }}
                        className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setVacations((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Verwijder vakantie"
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-300 text-slate-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live Calculation Summary */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-sm font-bold text-emerald-950 tabular">
                Resultaat: <span className="text-lg">{schedule.lessonDates.length}</span>{" "}
                trainingslessen op {weekdayName}
              </div>
              <div className="text-xs font-semibold text-emerald-800 tabular">
                {schedule.skippedVacationDates.length} vakantiedagen overgeslagen
              </div>
            </div>
            {schedule.firstLessonDate && schedule.lastLessonDate ? (
              <p className="mt-1 text-xs text-emerald-900 tabular">
                Eerste les: <strong>{formatDateNL(schedule.firstLessonDate)}</strong> · Laatste les:{" "}
                <strong>{formatDateNL(schedule.lastLessonDate)}</strong>
                {examDate ? ` · Examen op ${formatDateNL(examDate)}` : ""}
              </p>
            ) : (
              <p className="mt-1 text-xs text-red-700">
                Geen geldige lesdatums gevonden binnen deze start- en einddatum. Controleer uw datums.
              </p>
            )}
            {schedule.skippedVacationDates.length > 0 && (
              <p className="mt-1.5 text-xs text-emerald-800 tabular">
                Overgeslagen lesdagen:{" "}
                {schedule.skippedVacationDates
                  .map((s) => `${formatDateNL(s.date)} (${s.label})`)
                  .join(" · ")}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Annuleren
          </button>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={schedule.lessonDates.length === 0}
              onClick={() => submitWith(false)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
            >
              Alleen {schedule.lessonDates.length} datums aanmaken
            </button>
            <button
              type="button"
              disabled={schedule.lessonDates.length === 0}
              onClick={() => submitWith(true)}
              className="rounded-lg bg-[#e25718] px-4 py-2 text-sm font-semibold text-white hover:bg-[#f26522] disabled:opacity-50"
            >
              Seizoen aanmaken &amp; {schedule.lessonDates.length} trainingen genereren
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
