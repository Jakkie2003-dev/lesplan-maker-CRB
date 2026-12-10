import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import {
  EINDSPEL_OPTIONS,
  EXTRA_CONDITIE_OPTIONS,
  LEVEL_META,
  PERIOD_INFO,
} from "../data/protocols";
import { LessonGroup, LessonStatus, LessonWeek, LevelId, SeasonStats } from "../types";
import {
  formatDateNL,
  getIsoWeekNumber,
  getPeriodForLesson,
  sortWeeksChronologically,
} from "../utils/dates";
import {
  findEindspelOptionByText,
  findExtraConditieOptionByText,
  formatLevelsFull,
  formatLevelsShort,
  getCombinedWarmup,
  getMaxTheoryChapter,
  getPrimaryLevelId,
  isLessonChecked,
  normalizeLessonStatus,
  normalizeLevels,
} from "../utils/planner";

interface LessonModalProps {
  open: boolean;
  group: LessonGroup;
  week: LessonWeek | null;
  stats: SeasonStats;
  onClose: () => void;
  onSave: (updatedWeek: LessonWeek, keepOpen?: boolean) => void;
  onGenerateSingle: (week: LessonWeek) => LessonWeek;
  onPrintWeek: (week: LessonWeek) => void;
  onDeleteWeek: (weekId: string) => void;
  onNavigateWeek: (weekId: string) => void;
}

export const LessonModal: React.FC<LessonModalProps> = ({
  open,
  group,
  week,
  stats,
  onClose,
  onSave,
  onGenerateSingle,
  onPrintWeek,
  onDeleteWeek,
  onNavigateWeek,
}) => {
  const groupLevels = normalizeLevels(group.levels);

  const [date, setDate] = useState("");
  const [status, setStatus] = useState<LessonStatus>("gegenereerd");
  const [theme, setTheme] = useState("");
  const [targetLevels, setTargetLevels] = useState<LevelId[]>(groupLevels);
  const [warmup, setWarmup] = useState<string[]>([]);
  const [warmupNotes, setWarmupNotes] = useState("");
  const [examParts, setExamParts] = useState<number[]>([]);
  const [mainNotes, setMainNotes] = useState("");
  const [conditiePreset, setConditiePreset] = useState("");
  const [conditie, setConditie] = useState("");
  const [herhalingen, setHerhalingen] = useState("");
  const [eindspelPreset, setEindspelPreset] = useState("");
  const [eindspel, setEindspel] = useState("");

  useEffect(() => {
    if (!open || !week) return;
    const activeLessonLevels =
      week.targetLevels && week.targetLevels.length > 0
        ? normalizeLevels(week.targetLevels)
        : groupLevels;

    setDate(week.date || "");
    setStatus(normalizeLessonStatus(week.status));
    setTheme(week.theme || "");
    setTargetLevels(activeLessonLevels);
    setWarmup(
      week.warmup && week.warmup.length > 0
        ? [...week.warmup]
        : getCombinedWarmup(activeLessonLevels)
    );
    setWarmupNotes(week.warmupNotes || "");
    setExamParts([...(week.examParts || [])]);
    setMainNotes(week.mainNotes || "");
    const cOpt =
      (week.extra?.conditieOption &&
        EXTRA_CONDITIE_OPTIONS.find((o) => o.id === week.extra.conditieOption)) ||
      findExtraConditieOptionByText(week.extra?.conditie);
    setConditiePreset(cOpt ? cOpt.id : "");
    setConditie(week.extra?.conditie || "");
    setHerhalingen(week.extra?.herhalingen || "");

    const eOpt =
      (week.eindspelOption && EINDSPEL_OPTIONS.find((o) => o.id === week.eindspelOption)) ||
      findEindspelOptionByText(week.eindspel);
    setEindspelPreset(eOpt ? eOpt.id : "");
    setEindspel(week.eindspel || "");
  }, [open, week, group.id]);

  if (!open || !week) return null;

  const sorted = sortWeeksChronologically(group.weeks);
  const idx = sorted.findIndex((w) => w.id === week.id);
  const isoWeek = getIsoWeekNumber(date || week.date);
  const period = getPeriodForLesson({ date: date || week.date }, Math.max(0, idx), sorted.length, group.settings);
  const maxChap = getMaxTheoryChapter(targetLevels);
  const primaryMeta = LEVEL_META[getPrimaryLevelId(targetLevels)];
  const selectedObjs = primaryMeta.parts.filter((p) => examParts.includes(p.id));

  const buildDraftWeek = (overrideStatus?: LessonStatus): LessonWeek => {
    const cleanWarmup = warmup.map((s) => s.trim()).filter(Boolean);
    return {
      ...week,
      date: date || week.date,
      status: overrideStatus ?? status,
      theme: theme.trim(),
      targetLevels:
        groupLevels.length > 1 &&
        formatLevelsShort(targetLevels) !== formatLevelsShort(groupLevels)
          ? targetLevels
          : null,
      warmup: cleanWarmup.length > 0 ? cleanWarmup : getCombinedWarmup(targetLevels),
      warmupNotes: warmupNotes.trim(),
      examParts,
      mainNotes: mainNotes.trim(),
      extra: {
        conditie: conditie.trim(),
        herhalingen: herhalingen.trim(),
        conditieOption: conditiePreset || null,
      },
      eindspel: eindspel.trim(),
      eindspelOption: eindspelPreset || null,
    };
  };

  const toggleTargetLevel = (lid: LevelId) => {
    if (targetLevels.includes(lid)) {
      if (targetLevels.length <= 1) return;
      setTargetLevels(normalizeLevels(targetLevels.filter((x) => x !== lid)));
    } else {
      setTargetLevels(normalizeLevels([...targetLevels, lid]));
    }
  };

  const toggleExamPart = (id: number) => {
    setExamParts((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id].sort((a, b) => a - b)
    );
  };

  const getSeasonUsage = (partId: number) => {
    let chosenCount = 0;
    let executedCount = 0;
    group.weeks.forEach((w) => {
      const parts = w.id === week.id ? examParts : w.examParts || [];
      const st = w.id === week.id ? status : w.status;
      if (parts.includes(partId)) {
        chosenCount += 1;
        if (isLessonChecked(st)) executedCount += 1;
      }
    });
    return { chosenCount, executedCount };
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lesson-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="my-auto w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="lesson-modal-title" className="text-lg font-bold text-slate-900">
                {group.name} Leskaart · Week {isoWeek} (Les {idx + 1} van {sorted.length})
              </h2>
              {isLessonChecked(status) && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700">
                  <span>Gecontroleerd</span>
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-green-300 bg-green-100 text-[10px] font-extrabold text-green-700">
                    ✓
                  </span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {formatDateNL(date || week.date)} · {PERIOD_INFO[period].name} ·{" "}
              {formatLevelsFull(targetLevels)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Sluit leskaart"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#f26522] text-white hover:bg-[#e25718]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-6 py-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const updated = onGenerateSingle(buildDraftWeek());
                setTheme(updated.theme);
                setWarmup([...updated.warmup]);
                setWarmupNotes(updated.warmupNotes);
                setExamParts([...updated.examParts]);
                setMainNotes(updated.mainNotes);
                setConditie(updated.extra.conditie);
                setHerhalingen(updated.extra.herhalingen);
              }}
              className="rounded-lg bg-[#e25718] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#f26522]"
            >
              Genereer training
            </button>
            <button
              type="button"
              onClick={() => {
                const draft = buildDraftWeek();
                onSave(draft, true);
                onPrintWeek(draft);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              Print / PDF leskaart
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={idx <= 0}
              onClick={() => {
                onSave(buildDraftWeek(), true);
                if (idx > 0) onNavigateWeek(sorted[idx - 1].id);
              }}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-40"
            >
              Vorige week
            </button>
            <button
              type="button"
              disabled={idx >= sorted.length - 1}
              onClick={() => {
                onSave(buildDraftWeek(), true);
                if (idx < sorted.length - 1) onNavigateWeek(sorted[idx + 1].id);
              }}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-40"
            >
              Volgende week
            </button>
          </div>
        </div>

        <div className="space-y-6 p-6">
          {/* Lesgegevens */}
          <section className="space-y-3 border-b border-slate-200 pb-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">Lesgegevens &amp; status</h3>
              <span className="text-xs text-slate-500">{PERIOD_INFO[period].focusText}</span>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="lf-date">
                  Trainingsdatum
                </label>
                <input
                  id="lf-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="lf-status">
                  Status
                </label>
                <select
                  id="lf-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as LessonStatus)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="gegenereerd">Gegenereerd</option>
                  <option value="gecontroleerd">Gecontroleerd</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="lf-theme">
                  Thema van de les
                </label>
                <input
                  id="lf-theme"
                  type="text"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="Bijv. Bevrijdingsgrepen & zelfredding"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {groupLevels.length > 1 && (
              <div className="pt-1">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Geldt voor opleiding(en) in deze les
                </span>
                <div className="flex flex-wrap gap-2">
                  {groupLevels.map((lid) => {
                    const active = targetLevels.includes(lid);
                    return (
                      <button
                        key={lid}
                        type="button"
                        onClick={() => toggleTargetLevel(lid)}
                        className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                          active
                            ? "border-[#f26522] bg-[#f26522] text-white"
                            : "border-slate-300 bg-white text-slate-700"
                        }`}
                      >
                        {LEVEL_META[lid].name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* 1. Inzwemmen */}
          <section className="space-y-3 border-b border-slate-200 pb-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">1. Inzwemmen (verplicht)</h3>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500">
                  Standaard {formatLevelsShort(targetLevels)} programma
                </span>
                <button
                  type="button"
                  onClick={() => setWarmup(getCombinedWarmup(targetLevels))}
                  className="text-xs font-semibold text-slate-700 hover:underline"
                >
                  Herstel standaard
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {warmup.map((item, wIdx) => (
                <div key={wIdx} className="flex items-center gap-2">
                  <span className="w-6 text-xs text-slate-400 tabular">{wIdx + 1}.</span>
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => {
                      const next = [...warmup];
                      next[wIdx] = e.target.value;
                      setWarmup(next);
                    }}
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    disabled={warmup.length <= 1}
                    onClick={() => setWarmup((prev) => prev.filter((_, i) => i !== wIdx))}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                  >
                    Verwijder
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setWarmup((prev) => [...prev, ""])}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              + Regel toevoegen
            </button>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="lf-warmup-notes">
                Aanpassingen of extra instructie inzwemmen
              </label>
              <input
                id="lf-warmup-notes"
                type="text"
                value={warmupNotes}
                onChange={(e) => setWarmupNotes(e.target.value)}
                placeholder="Bijv. Gekleed uitvoeren of focus op stroomlijn"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </section>

          {/* 2. Hoofdonderdeel */}
          <section className="space-y-3 border-b border-slate-200 pb-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">
                2. Hoofdonderdeel (examenonderdelen)
              </h3>
              <span className="text-xs text-slate-500">
                Selecteer de behandelde examenonderdelen ({formatLevelsShort(targetLevels)})
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {stats.list.map((item) => {
                const checked = examParts.includes(item.part.id);
                const usage = getSeasonUsage(item.part.id);
                const statusColor =
                  item.norm === 0 || usage.chosenCount >= item.norm
                    ? "text-green-700"
                    : usage.chosenCount >= Math.ceil(item.norm / 2)
                    ? "text-amber-700"
                    : "text-red-700";

                return (
                  <label
                    key={item.part.id}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border p-2.5 transition ${
                      checked
                        ? "border-blue-500 bg-blue-50/70"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleExamPart(item.part.id)}
                        className="mt-0.5 h-4 w-4 accent-[#e25718]"
                      />
                      <span>
                        <div className="text-xs font-semibold text-slate-900">
                          {item.part.id}. {item.part.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.part.attire} · Doel: {item.norm}×
                        </div>
                      </span>
                    </span>
                    <span className={`text-right text-[11px] font-semibold tabular ${statusColor}`}>
                      {usage.chosenCount}× gekozen
                      <br />
                      <span className="font-normal">
                        {usage.executedCount}× gecontroleerd
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>

            {selectedObjs.length > 0 && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs">
                <div className="mb-1.5 font-bold text-slate-900">
                  Officiële exameneisen geselecteerde onderdelen ({formatLevelsFull(targetLevels)})
                </div>
                <div className="space-y-2">
                  {selectedObjs.map((p) => (
                    <div key={p.id} className="border-t border-slate-200 pt-2 first:border-t-0 first:pt-0">
                      <div className="font-semibold text-slate-900">
                        {p.id}. {p.name}
                      </div>
                      {targetLevels.map((lid) => {
                        const lp = LEVEL_META[lid].parts.find((x) => x.id === p.id) || p;
                        return (
                          <div key={lid} className="mt-0.5 text-slate-700">
                            {targetLevels.length > 1 ? (
                              <strong className="mr-1">{LEVEL_META[lid].shortName}</strong>
                            ) : null}
                            <span className="text-slate-500">[{lp.attire}]</span> {lp.protocol}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="lf-main-notes">
                Uitwerking hoofdonderdeel &amp; aandachtspunten
              </label>
              <textarea
                id="lf-main-notes"
                rows={4}
                value={mainNotes}
                onChange={(e) => setMainNotes(e.target.value)}
                placeholder="Oefenopzet, veiligheidspunten en opbouw van de geselecteerde examenonderdelen"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </section>

          {/* 3. Extra onderdelen */}
          <section className="space-y-3 border-b border-slate-200 pb-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">3. Extra onderdelen</h3>
              <span className="text-xs text-slate-500">
                Conditie, herhalingen &amp; theorie (H1 t/m H{maxChap})
              </span>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="lf-cond-preset">
                Kies extra onderdeel (conditie)
              </label>
              <select
                id="lf-cond-preset"
                value={conditiePreset}
                onChange={(e) => {
                  const val = e.target.value;
                  setConditiePreset(val);
                  const opt = EXTRA_CONDITIE_OPTIONS.find((o) => o.id === val);
                  if (opt) setConditie(opt.text);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">— Eigen tekst / geen preset —</option>
                {EXTRA_CONDITIE_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="lf-conditie">
                  Conditie / uitwerking
                </label>
                <textarea
                  id="lf-conditie"
                  rows={4}
                  value={conditie}
                  onChange={(e) => setConditie(e.target.value)}
                  placeholder="Bijv. 200m / 225m duurzwemmen binnen examentijd"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="lf-herhalingen">
                  Herhalingen &amp; theorie
                </label>
                <textarea
                  id="lf-herhalingen"
                  rows={4}
                  value={herhalingen}
                  onChange={(e) => setHerhalingen(e.target.value)}
                  placeholder="Bijv. Handleiding Life Saver H3/H4 bespreken op de kant"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </section>

          {/* 4. Eindspel */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">4. Eindspel</h3>
              <span className="text-xs text-slate-500">Kies een spel of vul zelf in</span>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="lf-eind-preset">
                Kies eindspel
              </label>
              <select
                id="lf-eind-preset"
                value={eindspelPreset}
                onChange={(e) => {
                  const val = e.target.value;
                  setEindspelPreset(val);
                  const opt = EINDSPEL_OPTIONS.find((o) => o.id === val);
                  if (opt) setEindspel(opt.text);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">— Eigen tekst / geen preset —</option>
                {EINDSPEL_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="lf-eindspel">
                Eindspel / uitwerking
              </label>
              <textarea
                id="lf-eindspel"
                rows={4}
                value={eindspel}
                onChange={(e) => setEindspel(e.target.value)}
                placeholder="Vul naar eigen inzicht een eindspel in"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </section>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            disabled={group.weeks.length <= 1}
            onClick={() => onDeleteWeek(week.id)}
            className="rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40"
          >
            Week verwijderen
          </button>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Sluiten
            </button>
            <button
              type="button"
              onClick={() => {
                setStatus("gecontroleerd");
                onSave(buildDraftWeek("gecontroleerd"), false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#e25718] px-4 py-2 text-sm font-semibold text-white hover:bg-[#f26522]"
            >
              <span>Leskaart opslaan</span>
              <span aria-hidden="true">✓</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
