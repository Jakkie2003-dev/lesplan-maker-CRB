import React, { useMemo, useState } from "react";
import { LEVEL_META, LEVEL_ORDER, PERIOD_INFO } from "../data/protocols";
import { LessonGroup, LevelId, VacationPeriod } from "../types";
import { PWAInstallButton } from "./PWAInstallButton";
import {
  computeSeasonSchedule,
  formatDateNL,
  normalizeVacations,
  WEEKDAY_OPTIONS,
} from "../utils/dates";
import {
  createDefaultPartTargets,
  getClothingStartDate,
  getPartTarget,
  getPrimaryLevelId,
  normalizeLevels,
} from "../utils/planner";

interface InstellingenViewProps {
  group: LessonGroup;
  canDeleteGroup: boolean;
  onBackToDashboard: () => void;
  onSaveSettings: (payload: {
    name: string;
    seasonName: string;
    brigadeName: string;
    levels: LevelId[];
    startDate: string;
    endDate: string;
    lessonWeekday: number;
    clothingStartDate: string;
    examDate: string;
    vacations: VacationPeriod[];
    countPlannedInNorm: boolean;
    normCount: number;
    regenerateTrainings: boolean;
  }) => void;
  onSavePartTargets: (targets: Record<number, number>, normCount: number, generateAfter: boolean) => void;
  onAddCustomPart: (name: string) => void;
  onRemoveCustomPart: (id: string) => void;
  onResetGroup: () => void;
  onDeleteGroup: () => void;
  onDownloadStandaloneAll: () => void;
  onDownloadStandaloneGroup: () => void;
}

export const InstellingenView: React.FC<InstellingenViewProps> = ({
  group,
  canDeleteGroup,
  onBackToDashboard,
  onSaveSettings,
  onSavePartTargets,
  onAddCustomPart,
  onRemoveCustomPart,
  onResetGroup,
  onDeleteGroup,
  onDownloadStandaloneAll,
  onDownloadStandaloneGroup,
}) => {
  const [name, setName] = useState(group.name);
  const [seasonName, setSeasonName] = useState(group.settings.seasonName);
  const [brigadeName, setBrigadeName] = useState(group.settings.brigadeName);
  const [levels, setLevels] = useState<LevelId[]>(normalizeLevels(group.levels));
  const [startDate, setStartDate] = useState(group.settings.startDate);
  const [endDate, setEndDate] = useState(group.settings.endDate);
  const [lessonWeekday, setLessonWeekday] = useState<number>(group.settings.lessonWeekday ?? 5);
  const [clothingStartDate, setClothingStartDate] = useState(getClothingStartDate(group));
  const [examDate, setExamDate] = useState(group.settings.examDate || "");
  const [vacations, setVacations] = useState<VacationPeriod[]>(
    normalizeVacations(group.settings.vacations)
  );
  const [countPlannedInNorm, setCountPlannedInNorm] = useState(
    Boolean(group.settings.countPlannedInNorm)
  );
  const [normCount, setNormCount] = useState<number>(group.settings.normCount || 4);
  const [regenerateOnSave, setRegenerateOnSave] = useState<boolean>(true);
  const [partTargets, setPartTargets] = useState<Record<number, number>>(() => {
    const map: Record<number, number> = {};
    for (let i = 1; i <= 13; i++) map[i] = getPartTarget(group, i);
    return map;
  });
  const [customPartInput, setCustomPartInput] = useState("");

  const primaryMeta = LEVEL_META[getPrimaryLevelId(levels)];

  const liveSchedule = useMemo(
    () => computeSeasonSchedule(startDate, endDate, vacations, examDate, lessonWeekday),
    [startDate, endDate, vacations, examDate, lessonWeekday]
  );

  const toggleLevel = (lid: LevelId) => {
    if (levels.includes(lid)) {
      if (levels.length <= 1) return;
      setLevels(normalizeLevels(levels.filter((x) => x !== lid)));
    } else {
      setLevels(normalizeLevels([...levels, lid]));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      name: name.trim() || group.name,
      seasonName: seasonName.trim() || "Seizoen 2026-2027",
      brigadeName: brigadeName.trim() || "Reddingsbrigade",
      levels,
      startDate,
      endDate,
      lessonWeekday,
      clothingStartDate: clothingStartDate || startDate,
      examDate,
      vacations: normalizeVacations(vacations),
      countPlannedInNorm,
      normCount,
      regenerateTrainings: regenerateOnSave,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="mb-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            &larr; Terug naar dashboard
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Instellingen · {group.name}
          </h1>
          <p className="text-sm text-slate-600">
            Beheer lesgroep, opleidingencombinatie, seizoensdatums, vakanties en herhalingen
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-bold text-slate-900">
              Lesgroep, seizoensduur &amp; vakanties
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-5">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="set-name">
                  Naam van de lesgroep
                </label>
                <input
                  id="set-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="set-season">
                  Naam van het seizoen
                </label>
                <input
                  id="set-season"
                  type="text"
                  required
                  value={seasonName}
                  onChange={(e) => setSeasonName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="set-brigade">
                Brigade / opleidingsgroep
              </label>
              <input
                id="set-brigade"
                type="text"
                required
                value={brigadeName}
                onChange={(e) => setBrigadeName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                Gecombineerde opleiding(en) in deze groep
              </span>
              <div className="flex flex-wrap gap-2">
                {LEVEL_ORDER.map((lid) => {
                  const active = levels.includes(lid);
                  return (
                    <button
                      key={lid}
                      type="button"
                      onClick={() => toggleLevel(lid)}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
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

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="set-start">
                  Startdatum seizoen
                </label>
                <input
                  id="set-start"
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="set-end">
                  Einddatum seizoen
                </label>
                <input
                  id="set-end"
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="set-weekday">
                  Lesdag van de week
                </label>
                <select
                  id="set-weekday"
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

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="set-clothing">
                  Met kleding zwemmen vanaf
                </label>
                <input
                  id="set-clothing"
                  type="date"
                  value={clothingStartDate}
                  onChange={(e) => setClothingStartDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div className="rounded-lg border border-red-200 bg-red-50/50 p-2.5">
                <label className="mb-1 block text-xs font-semibold text-red-900" htmlFor="set-exam">
                  Examen datum (optioneel)
                </label>
                <input
                  id="set-exam"
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm text-slate-900"
                />
              </div>
            </div>

            {/* Vakanties */}
            <div className="border-t border-slate-200 pt-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-slate-800">Vakanties (geen les)</div>
                  <p className="text-xs text-slate-500">
                    Lesdatums binnen deze periodes worden automatisch overgeslagen.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setVacations((prev) => [...prev, { label: "", start: "", end: "" }])
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  + Vakantie toevoegen
                </button>
              </div>

              <div className="space-y-2">
                {vacations.length === 0 ? (
                  <p className="text-xs text-slate-500">Geen vakanties ingesteld.</p>
                ) : (
                  vacations.map((v, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 sm:grid-cols-[1.2fr_1fr_1fr_auto] sm:items-end"
                    >
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Naam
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
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Startdatum
                        </label>
                        <input
                          type="date"
                          value={v.start}
                          onChange={(e) => {
                            const next = [...vacations];
                            next[idx] = {
                              ...next[idx],
                              start: e.target.value,
                              end: next[idx].end || e.target.value,
                            };
                            setVacations(next);
                          }}
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Einddatum
                        </label>
                        <input
                          type="date"
                          value={v.end || v.start}
                          onChange={(e) => {
                            const next = [...vacations];
                            next[idx] = { ...next[idx], end: e.target.value };
                            setVacations(next);
                          }}
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setVacations((prev) => prev.filter((_, i) => i !== idx))}
                        className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Verwijder
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Live berekening */}
            <div className="rounded-lg border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-xs text-slate-800">
              <div className="font-bold text-slate-900 tabular">
                Berekend voor dit seizoen: {liveSchedule.lessonDates.length} trainingslessen ·{" "}
                {liveSchedule.skippedVacationDates.length} vakantiedagen overgeslagen
              </div>
              {liveSchedule.firstLessonDate && liveSchedule.lastLessonDate && (
                <div className="mt-0.5 text-slate-600 tabular">
                  Eerste les: {formatDateNL(liveSchedule.firstLessonDate)} · Laatste les:{" "}
                  {formatDateNL(liveSchedule.lastLessonDate)}
                </div>
              )}
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={regenerateOnSave}
                  onChange={(e) => setRegenerateOnSave(e.target.checked)}
                  className="accent-[#e25718]"
                />
                <span>
                  Na opslaan direct alle {liveSchedule.lessonDates.length} trainingen genereren (gecontroleerde lessen blijven behouden)
                </span>
              </label>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={countPlannedInNorm}
                  onChange={(e) => setCountPlannedInNorm(e.target.checked)}
                  className="accent-[#e25718]"
                />
                <span>Gegenereerde leskaarten meetellen in normstatus</span>
              </label>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="rounded-lg bg-[#e25718] px-4 py-2 text-sm font-semibold text-white hover:bg-[#f26522]"
              >
                Opslaan &amp; {liveSchedule.lessonDates.length} lessen toepassen
              </button>
            </div>
          </form>
        </div>

        {/* Groepsbeheer + Eigen onderdelen */}
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-bold text-slate-900">Eigen onderdelen toevoegen</h2>
            </div>
            <div className="space-y-3 p-5">
              <p className="text-xs text-slate-600">
                Voeg eigen trainingsonderdelen toe aan de seizoentabel om ze per les aan te vinken.
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  maxLength={90}
                  value={customPartInput}
                  onChange={(e) => setCustomPartInput(e.target.value)}
                  placeholder="Naam van eigen onderdeel"
                  className="min-w-[200px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!customPartInput.trim()) return;
                    onAddCustomPart(customPartInput.trim());
                    setCustomPartInput("");
                  }}
                  className="rounded-lg bg-[#e25718] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#f26522]"
                >
                  + Toevoegen
                </button>
              </div>
              <div className="space-y-1.5">
                {(group.customParts || []).length === 0 ? (
                  <p className="text-xs text-slate-500">Nog geen eigen onderdelen toegevoegd.</p>
                ) : (
                  group.customParts.map((part) => (
                    <div
                      key={part.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      <span>{part.name}</span>
                      <button
                        type="button"
                        onClick={() => onRemoveCustomPart(part.id)}
                        className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Verwijderen
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-bold text-slate-900">Opslag &amp; groepsbeheer</h2>
            </div>
            <div className="space-y-4 p-5">
              <p className="text-sm text-slate-600">
                Alle lesgroepen en combinaties voor <strong>Lifesaver 1, 2 &amp; 3</strong> worden
                automatisch bewaard in uw browser.
              </p>

              <div className="border-t border-slate-200 pt-4">
                <div className="text-xs font-semibold text-slate-900">
                  Windows PC-app &amp; Stand-alone HTML
                </div>
                <p className="mt-1 mb-3 text-xs text-slate-600">
                  Installeer de planner als losse app op uw Windows PC (Startmenu &amp; offline
                  gebruik via Edge/Chrome), of download één zelfstandig HTML-bestand voor op uw
                  bureaublad.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <PWAInstallButton
                    variant="settings"
                    onDownloadOfflineHtml={onDownloadStandaloneAll}
                  />
                  <button
                    type="button"
                    onClick={onDownloadStandaloneAll}
                    className="rounded-lg bg-[#e25718] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#f26522]"
                  >
                    Download stand-alone HTML (alle groepen)
                  </button>
                  <button
                    type="button"
                    onClick={onDownloadStandaloneGroup}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Alleen {group.name} (.html)
                  </button>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <div className="text-xs font-semibold text-red-700">
                  Lesgroep leegmaken of verwijderen
                </div>
                <p className="mt-1 mb-3 text-xs text-slate-600">
                  Zet <strong>{group.name}</strong> terug naar een leeg seizoen met behoud van de
                  huidige seizoensdatums, of verwijder deze groep.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onResetGroup}
                    className="rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    Reset lesgroep
                  </button>
                  {canDeleteGroup && (
                    <button
                      type="button"
                      onClick={onDeleteGroup}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Verwijder groep
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Herhalingen per examenonderdeel */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-base font-bold text-slate-900">
              Herhalingen per examenonderdeel (1 t/m 13)
            </h2>
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
              <span>Standaardnorm:</span>
              <input
                type="number"
                min={1}
                max={20}
                value={normCount}
                onChange={(e) => setNormCount(Math.max(1, Math.min(20, Number(e.target.value) || 4)))}
                className="w-14 rounded border border-slate-300 px-2 py-1 text-right text-xs font-semibold tabular"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPartTargets(createDefaultPartTargets(normCount))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Alles op standaardnorm ({normCount}×)
            </button>
            <button
              type="button"
              onClick={() => onSavePartTargets(partTargets, normCount, true)}
              className="rounded-lg bg-[#e25718] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#f26522]"
            >
              Herhalingen opslaan &amp; seizoen genereren
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                <th className="px-4 py-2.5">#</th>
                <th className="px-4 py-2.5">Examenonderdeel</th>
                <th className="px-4 py-2.5 text-right">Gewenst aantal herhalingen</th>
              </tr>
            </thead>
            <tbody>
              {primaryMeta.parts.map((p) => (
                <tr key={p.id} className="border-b border-slate-200 last:border-b-0">
                  <td className="px-4 py-2.5 text-slate-500 tabular">{p.id}</td>
                  <td className="px-4 py-2.5">
                    <div className="font-semibold text-slate-900">{p.name}</div>
                    <div className="text-xs text-slate-500">
                      {PERIOD_INFO[p.period].name} · {p.attire}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={partTargets[p.id] ?? normCount}
                      onChange={(e) => {
                        const val = Math.max(0, Math.min(20, Number(e.target.value) || 0));
                        setPartTargets((prev) => ({ ...prev, [p.id]: val }));
                      }}
                      aria-label={`Herhalingen voor ${p.name}`}
                      className="w-16 rounded border border-slate-300 px-2 py-1 text-right text-sm tabular"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
