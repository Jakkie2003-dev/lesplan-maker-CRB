import { useCallback, useEffect, useMemo, useState } from "react";
import { Settings } from "lucide-react";
import { ConfirmAction, ConfirmModal } from "./components/ConfirmModal";
import { DashboardView } from "./components/DashboardView";
import { InstellingenView } from "./components/InstellingenView";
import { JaarplanningView } from "./components/JaarplanningView";
import { LessonModal } from "./components/LessonModal";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { PWAInstallButton } from "./components/PWAInstallButton";
import { SeasonWizardModal, SeasonWizardPayload } from "./components/SeasonWizardModal";
import { TrainingenView } from "./components/TrainingenView";
import { LEVEL_META, LEVEL_ORDER, PRIORITY_META } from "./data/protocols";
import { LessonGroup, LessonWeek, LevelId, PriorityKey, RootState, TabKey } from "./types";
import {
  addDays,
  formatDateNL,
  sortWeeksChronologically,
  splitLessonsUpcomingAndExpired,
} from "./utils/dates";
import {
  exportSeasonExcel,
  exportYearPlanCsv,
  printAllWeekCards,
  printSeasonMatrix,
  printWeekCard,
  printYearPlan,
} from "./utils/export";
import { downloadStandaloneHtml } from "./utils/standaloneHtml";
import {
  applyFairTargetsFromPriorities,
  applySeasonScheduleToGroup,
  computeExamStats,
  createDefaultGroup,
  createDefaultPartPriorities,
  createDefaultPartTargets,
  createEmptyLesson,
  formatLevelsFull,
  formatLevelsShort,
  generateSeasonTrainings,
  generateTrainingForWeek,
  getMaxTheoryChapter,
  isLessonChecked,
  loadState,
  normalizeLevels,
  saveState,
  syncWeekTrainingFromExamParts,
} from "./utils/planner";

interface ToastItem {
  id: number;
  message: string;
}

export default function App() {
  const [rootState, setRootState] = useState<RootState>(() => loadState());
  const [activeTab, setActiveTab] = useState<TabKey>("dashboard");
  const [activeWeekId, setActiveWeekId] = useState<string | null>(null);
  const [seasonWizardOpen, setSeasonWizardOpen] = useState<boolean>(false);
  const [seasonWizardMode, setSeasonWizardMode] = useState<"update" | "create">("update");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    actions: ConfirmAction[];
  }>({ open: false, title: "", description: "", actions: [] });

  const showToast = useCallback((message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const updateState = useCallback(
    (updater: (draft: RootState) => RootState) => {
      setRootState((prev) => {
        const cloned: RootState = JSON.parse(JSON.stringify(prev));
        const next = updater(cloned);
        saveState(next);
        return next;
      });
    },
    []
  );

  const activeGroup = useMemo(() => {
    return rootState.groups.find((g) => g.id === rootState.activeGroupId) || rootState.groups[0];
  }, [rootState]);

  const activeLevels = useMemo(() => normalizeLevels(activeGroup.levels), [activeGroup.levels]);
  const stats = useMemo(() => computeExamStats(activeGroup), [activeGroup]);
  const maxChap = getMaxTheoryChapter(activeLevels);

  const activeWeek = useMemo(() => {
    if (!activeWeekId) return null;
    return activeGroup.weeks.find((w) => w.id === activeWeekId) || null;
  }, [activeGroup, activeWeekId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (confirmState.open) setConfirmState((s) => ({ ...s, open: false }));
        else if (seasonWizardOpen) setSeasonWizardOpen(false);
        else if (activeWeekId) setActiveWeekId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmState.open, seasonWizardOpen, activeWeekId]);

  const mutateActiveGroup = (fn: (group: LessonGroup) => void) => {
    updateState((draft) => {
      const grp = draft.groups.find((g) => g.id === draft.activeGroupId) || draft.groups[0];
      fn(grp);
      return draft;
    });
  };

  const requestGenerateSeason = () => {
    const hasGenerated = activeGroup.weeks.some((w) => (w.examParts || []).length > 0);
    if (!hasGenerated) {
      mutateActiveGroup((grp) => {
        applyFairTargetsFromPriorities(grp);
        generateSeasonTrainings(grp, true);
      });
      showToast(
        `${activeGroup.name}: ${activeGroup.weeks.length} leskaarten gegenereerd en klaargezet.`
      );
      return;
    }

    setConfirmState({
      open: true,
      title: `Seizoen genereren (${activeGroup.name})`,
      description: `Er staan al gegenereerde leskaarten voor ${activeGroup.name} (${formatLevelsFull(
        activeGroup.levels
      )}). Gecontroleerde leskaarten blijven altijd behouden. Hoe wilt u doorgaan?`,
      actions: [
        {
          label: "Alleen lege leskaarten vullen",
          variant: "secondary",
          onClick: () => {
            setConfirmState((s) => ({ ...s, open: false }));
            mutateActiveGroup((grp) => {
              applyFairTargetsFromPriorities(grp);
              generateSeasonTrainings(grp, false);
            });
            showToast(`Lege leskaarten voor ${activeGroup.name} ingevuld.`);
          },
        },
        {
          label: `Alle ${activeGroup.weeks.length} lessen opnieuw genereren`,
          variant: "primary",
          onClick: () => {
            setConfirmState((s) => ({ ...s, open: false }));
            mutateActiveGroup((grp) => {
              applyFairTargetsFromPriorities(grp);
              generateSeasonTrainings(grp, true);
            });
            showToast(`${activeGroup.name}: trainingen opnieuw gegenereerd.`);
          },
        },
      ],
    });
  };

  const handleConfirmSeasonWizard = (payload: SeasonWizardPayload) => {
    if (payload.mode === "create") {
      const newGroup = createDefaultGroup(null, payload.name, payload.levels, {
        seasonName: payload.seasonName,
        startDate: payload.startDate,
        endDate: payload.endDate,
        lessonWeekday: payload.lessonWeekday,
        clothingStartDate: payload.clothingStartDate,
        examDate: payload.examDate,
        vacations: payload.vacations,
      });

      if (payload.generateTrainings) {
        generateSeasonTrainings(newGroup, true);
      }

      updateState((draft) => {
        draft.groups.push(newGroup);
        draft.activeGroupId = newGroup.id;
        return draft;
      });
      setSeasonWizardOpen(false);
      if (payload.generateTrainings) {
        setActiveTab("trainingen");
        showToast(
          `Lesgroep "${newGroup.name}" aangemaakt met exact ${newGroup.weeks.length} gegenereerde trainingen.`
        );
      } else {
        setActiveTab("jaarplanning");
        showToast(
          `Lesgroep "${newGroup.name}" aangemaakt met ${newGroup.weeks.length} lesdatums.`
        );
      }
      return;
    }

    let finalLessonCount = 0;
    let skippedCount = 0;
    updateState((draft) => {
      const grp = draft.groups.find((g) => g.id === draft.activeGroupId) || draft.groups[0];
      grp.name = payload.name;
      grp.settings.seasonName = payload.seasonName;
      const res = applySeasonScheduleToGroup(grp, {
        startDate: payload.startDate,
        endDate: payload.endDate,
        lessonWeekday: payload.lessonWeekday,
        vacations: payload.vacations,
        examDate: payload.examDate,
        clothingStartDate: payload.clothingStartDate,
        levels: payload.levels,
      });
      finalLessonCount = res.lessonDates.length;
      skippedCount = res.skippedCount;
      if (payload.generateTrainings) {
        generateSeasonTrainings(grp, true);
      }
      return draft;
    });

    setSeasonWizardOpen(false);
    if (payload.generateTrainings) {
      setActiveTab("trainingen");
      showToast(
        `Seizoen bijgewerkt: ${finalLessonCount} trainingen gegenereerd (${skippedCount} vakantiedagen overgeslagen).`
      );
    } else {
      showToast(
        `Seizoen bijgewerkt: ${finalLessonCount} lesdatums ingepland (${skippedCount} vakantiedagen overgeslagen).`
      );
    }
  };

  return (
    <>
      <div id="app-shell">
        {/* Top Bar (Strict 3-zone layout) */}
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-8 px-6">
            <a
              href="#dashboard"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab("dashboard");
              }}
              className="inline-flex shrink-0 items-center gap-2.5 text-base font-bold tracking-tight text-slate-900 whitespace-nowrap"
            >
              <span
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#f26522]"
                aria-hidden="true"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="3.5" />
                  <line x1="5.6" y1="5.6" x2="9.5" y2="9.5" />
                  <line x1="14.5" y1="14.5" x2="18.4" y2="18.4" />
                  <line x1="18.4" y1="5.6" x2="14.5" y2="9.5" />
                  <line x1="9.5" y1="14.5" x2="5.6" y2="18.4" />
                </svg>
              </span>
              <span>Lifesaver Jaarplanner</span>
            </a>

            <nav className="flex items-center gap-6 overflow-x-auto" role="tablist" aria-label="Hoofdnavigatie">
              {(
                [
                  { id: "dashboard", label: "Dashboard" },
                  { id: "jaarplanning", label: "Jaarplanning" },
                  { id: "trainingen", label: "Trainingen" },
                ] as const
              ).map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative py-5 text-sm whitespace-nowrap shrink-0 transition ${
                      selected
                        ? "font-semibold text-[#f26522]"
                        : "font-medium text-slate-600 hover:text-[#f26522]"
                    }`}
                  >
                    {tab.label}
                    {selected && (
                      <span className="absolute right-0 bottom-0 left-0 h-0.5 bg-[#f26522]" />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center justify-end gap-2.5">
              <PWAInstallButton
                variant="header"
                onDownloadOfflineHtml={async () => {
                  try {
                    const file = await downloadStandaloneHtml(rootState);
                    showToast(`Stand-alone HTML gedownload: ${file}`);
                  } catch {
                    showToast("Stand-alone HTML kon niet worden aangemaakt.");
                  }
                }}
              />
              <button
                type="button"
                onClick={() => {
                  setSeasonWizardMode("update");
                  setSeasonWizardOpen(true);
                }}
                className="inline-flex h-9 items-center justify-center rounded-lg bg-[#e25718] px-3.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#f26522]"
              >
                Lesseizoen aanmaken
              </button>
              <button
                type="button"
                aria-label="Instellingen openen"
                title={activeTab === "instellingen" ? "Terug naar dashboard" : "Instellingen"}
                onClick={() =>
                  setActiveTab((prev) => (prev === "instellingen" ? "dashboard" : "instellingen"))
                }
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition ${
                  activeTab === "instellingen"
                    ? "border-[#f26522] bg-[#f26522] text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Settings className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Sub-Bar: Opleiding & Groep Switcher */}
        <div className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-6 py-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-slate-600">Lesgroep:</span>
              <select
                value={activeGroup.id}
                onChange={(e) => {
                  const nextId = e.target.value;
                  updateState((draft) => {
                    draft.activeGroupId = nextId;
                    return draft;
                  });
                  const found = rootState.groups.find((g) => g.id === nextId);
                  if (found) showToast(`Overgeschakeld naar lesgroep "${found.name}".`);
                }}
                aria-label="Selecteer lesgroep"
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900"
              >
                {rootState.groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({formatLevelsShort(g.levels)})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setSeasonWizardMode("create");
                  setSeasonWizardOpen(true);
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 whitespace-nowrap hover:bg-slate-50"
              >
                + Groep
              </button>

              <span className="ml-1 text-xs font-semibold text-slate-600">
                Opleidingen in groep:
              </span>
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Actieve opleidingen">
                {LEVEL_ORDER.map((lid) => {
                  const active = activeLevels.includes(lid);
                  return (
                    <button
                      key={lid}
                      type="button"
                      onClick={() => {
                        if (active && activeLevels.length <= 1) {
                          showToast("Minimaal één Lifesaver-opleiding moet actief blijven.");
                          return;
                        }
                        const nextLevels = active
                          ? normalizeLevels(activeLevels.filter((x) => x !== lid))
                          : normalizeLevels([...activeLevels, lid]);
                        mutateActiveGroup((grp) => {
                          grp.levels = nextLevels;
                        });
                        showToast(
                          `Opleidingen voor "${activeGroup.name}" bijgewerkt: ${formatLevelsFull(
                            nextLevels
                          )}.`
                        );
                      }}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition ${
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

            <div className="text-xs text-slate-600 tabular">
              {formatLevelsFull(activeLevels)} · {formatDateNL(activeGroup.settings.startDate)} t/m{" "}
              {formatDateNL(activeGroup.settings.endDate)} · {activeGroup.weeks.length} lessen ·
              Theorie H1–H{maxChap}
            </div>
          </div>
        </div>

        {/* Main Workspace */}
        <main className="mx-auto max-w-[1320px] px-6 py-6 pb-16">
          {activeTab === "dashboard" && (
            <DashboardView
              group={activeGroup}
              stats={stats}
              onOpenSeasonWizard={() => {
                setSeasonWizardMode("update");
                setSeasonWizardOpen(true);
              }}
              onOpenWeek={(weekId) => setActiveWeekId(weekId)}
              onToggleMatrixPart={(weekId, partId) => {
                mutateActiveGroup((grp) => {
                  const week = grp.weeks.find((w) => w.id === weekId);
                  if (!week) return;
                  if (!Array.isArray(week.examParts)) week.examParts = [];
                  if (week.examParts.includes(partId)) {
                    week.examParts = week.examParts.filter((id) => id !== partId);
                  } else {
                    week.examParts = [...week.examParts, partId].sort((a, b) => a - b);
                  }
                  syncWeekTrainingFromExamParts(week, grp);
                });
              }}
              onToggleCustomPart={(weekId, customPartId) => {
                mutateActiveGroup((grp) => {
                  const week = grp.weeks.find((w) => w.id === weekId);
                  if (!week) return;
                  if (!Array.isArray(week.customParts)) week.customParts = [];
                  week.customParts = week.customParts.includes(customPartId)
                    ? week.customParts.filter((id) => id !== customPartId)
                    : [...week.customParts, customPartId];
                });
              }}
              onUpdateMeta={(patch) => {
                mutateActiveGroup((grp) => {
                  if (patch.trainers !== undefined) grp.settings.trainers = patch.trainers;
                  if (patch.startTime !== undefined) grp.settings.startTime = patch.startTime || "19:00";
                  if (patch.durationMinutes !== undefined) {
                    grp.settings.durationMinutes = patch.durationMinutes;
                  }
                });
              }}
              onOpenTrainingVanDeWeek={() => {
                const sorted = sortWeeksChronologically(activeGroup.weeks);
                const split = splitLessonsUpcomingAndExpired(sorted);
                const target =
                  (split.highlightedId && sorted.find((w) => w.id === split.highlightedId)) ||
                  split.upcoming[0] ||
                  sorted[0];
                if (!target) {
                  showToast("Geen training van de week gevonden.");
                  return;
                }
                setActiveWeekId(target.id);
              }}
              onPrintMatrix={() => {
                if (!printSeasonMatrix(activeGroup)) {
                  showToast("De seizoentabel kon niet worden afgedrukt.");
                }
              }}
              onExportExcel={() => {
                if (exportSeasonExcel(activeGroup)) {
                  showToast("Excel-export gemaakt van de seizoentabel.");
                } else {
                  showToast("Geen seizoentabel beschikbaar om te exporteren.");
                }
              }}
              onClearPlanning={() => {
                setConfirmState({
                  open: true,
                  title: "Planning leegmaken",
                  description: `Weet u zeker dat u alle lessen uit het overzicht van ${activeGroup.name} wilt wissen?`,
                  actions: [
                    {
                      label: "Planning leegmaken",
                      variant: "danger",
                      onClick: () => {
                        setConfirmState((s) => ({ ...s, open: false }));
                        mutateActiveGroup((grp) => {
                          grp.weeks = [];
                          grp.settings.lessonCount = 0;
                        });
                        showToast("Planning leeggemaakt.");
                      },
                    },
                  ],
                });
              }}
            />
          )}

          {activeTab === "jaarplanning" && (
            <JaarplanningView
              group={activeGroup}
              stats={stats}
              onOpenWeek={(weekId) => setActiveWeekId(weekId)}
              onOpenSeasonWizard={() => {
                setSeasonWizardMode("update");
                setSeasonWizardOpen(true);
              }}
              onAddWeek={() => {
                const sorted = sortWeeksChronologically(activeGroup.weeks);
                const lastDate =
                  sorted.length > 0
                    ? sorted[sorted.length - 1].date
                    : activeGroup.settings.startDate;
                const nextDate = addDays(lastDate, 7);
                const newWeek = createEmptyLesson(
                  nextDate,
                  activeGroup.weeks.length,
                  activeLevels
                );
                mutateActiveGroup((grp) => {
                  grp.weeks.push(newWeek);
                  grp.settings.lessonCount = grp.weeks.length;
                  if (nextDate > grp.settings.endDate) grp.settings.endDate = nextDate;
                });
                setActiveWeekId(newWeek.id);
                showToast(`Nieuwe les toegevoegd (${formatDateNL(nextDate)}).`);
              }}
              onExportCsv={() => {
                exportYearPlanCsv(activeGroup);
                showToast(`${activeGroup.name} jaarplanning geëxporteerd als CSV.`);
              }}
              onPrintYearPlan={() => printYearPlan(activeGroup)}
              onGenerateSeason={requestGenerateSeason}
              onChangeClothingStartDate={(date) => {
                mutateActiveGroup((grp) => {
                  grp.settings.clothingStartDate = date;
                  applyFairTargetsFromPriorities(grp);
                });
                showToast(`Kledingzwemmen ingesteld vanaf ${formatDateNL(date)}.`);
              }}
              onChangePriority={(partId: number, prio: PriorityKey) => {
                mutateActiveGroup((grp) => {
                  if (!grp.settings.partPriorities) {
                    grp.settings.partPriorities = createDefaultPartPriorities("belangrijk");
                  }
                  grp.settings.partPriorities[partId] = prio;
                  applyFairTargetsFromPriorities(grp);
                });
              }}
              onResetPriorities={() => {
                mutateActiveGroup((grp) => {
                  grp.settings.partPriorities = createDefaultPartPriorities("belangrijk");
                  applyFairTargetsFromPriorities(grp);
                });
                showToast("Alle 13 examenonderdelen ingesteld op 'Belangrijk'.");
              }}
              onGotoSettings={() => setActiveTab("instellingen")}
            />
          )}

          {activeTab === "trainingen" && (
            <TrainingenView
              group={activeGroup}
              onOpenWeek={(weekId) => setActiveWeekId(weekId)}
              onOpenSeasonWizard={() => {
                setSeasonWizardMode("update");
                setSeasonWizardOpen(true);
              }}
              onPrintAllLessons={() => {
                const count = printAllWeekCards(activeGroup);
                if (count > 0) showToast(`${count} leskaarten klaargezet om te printen.`);
                else showToast("Er zijn nog geen leskaarten om te printen.");
              }}
              onGenerateSeason={requestGenerateSeason}
              onGenerateNextTraining={() => {
                const sorted = sortWeeksChronologically(activeGroup.weeks);
                const split = splitLessonsUpcomingAndExpired(sorted);
                const target =
                  split.upcoming.find((w) => !isLessonChecked(w.status)) ||
                  sorted.find((w) => !isLessonChecked(w.status));
                if (!target) {
                  showToast("Alle leskaarten zijn al gecontroleerd. Voeg eerst een nieuwe les toe.");
                  return;
                }
                mutateActiveGroup((grp) => {
                  const res = generateTrainingForWeek(grp, target.id);
                  if (res.chosenNames.length > 0) {
                    showToast(`Training gegenereerd: ${res.chosenNames.join(", ")}.`);
                  }
                });
                setActiveWeekId(target.id);
              }}
            />
          )}

          {activeTab === "instellingen" && (
            <InstellingenView
              group={activeGroup}
              canDeleteGroup={rootState.groups.length > 1}
              onBackToDashboard={() => setActiveTab("dashboard")}
              onSaveSettings={(payload) => {
                let finalCount = 0;
                let skippedCount = 0;
                mutateActiveGroup((grp) => {
                  grp.name = payload.name;
                  grp.settings.seasonName = payload.seasonName;
                  grp.settings.brigadeName = payload.brigadeName;
                  grp.settings.countPlannedInNorm = payload.countPlannedInNorm;
                  grp.settings.normCount = payload.normCount;

                  const res = applySeasonScheduleToGroup(grp, {
                    startDate: payload.startDate,
                    endDate: payload.endDate,
                    lessonWeekday: payload.lessonWeekday,
                    vacations: payload.vacations,
                    examDate: payload.examDate,
                    clothingStartDate: payload.clothingStartDate,
                    levels: payload.levels,
                  });
                  finalCount = res.lessonDates.length;
                  skippedCount = res.skippedCount;

                  if (payload.regenerateTrainings) {
                    generateSeasonTrainings(grp, true);
                  }
                });
                showToast(
                  `Instellingen opgeslagen: ${finalCount} lessen ingepland (${skippedCount} vakantiedagen overgeslagen).`
                );
              }}
              onSavePartTargets={(targets, normCount, generateAfter) => {
                mutateActiveGroup((grp) => {
                  grp.settings.normCount = normCount;
                  grp.settings.partTargets = { ...targets };
                });
                if (generateAfter) requestGenerateSeason();
                else showToast("Herhalingen opgeslagen.");
              }}
              onAddCustomPart={(name) => {
                mutateActiveGroup((grp) => {
                  if (!Array.isArray(grp.customParts)) grp.customParts = [];
                  if (grp.customParts.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
                    return;
                  }
                  grp.customParts.push({
                    id: `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
                    name,
                  });
                });
                showToast(`Eigen onderdeel toegevoegd: ${name}`);
              }}
              onRemoveCustomPart={(id) => {
                mutateActiveGroup((grp) => {
                  grp.customParts = (grp.customParts || []).filter((p) => p.id !== id);
                  grp.weeks.forEach((w) => {
                    w.customParts = (w.customParts || []).filter((pid) => pid !== id);
                  });
                });
                showToast("Eigen onderdeel verwijderd.");
              }}
              onResetGroup={() => {
                setConfirmState({
                  open: true,
                  title: `Lesgroep resetten (${activeGroup.name})`,
                  description: `Weet u zeker dat u alle lessen van ${activeGroup.name} wilt terugzetten naar een leeg seizoen?`,
                  actions: [
                    {
                      label: "Ja, reset lesgroep",
                      variant: "danger",
                      onClick: () => {
                        setConfirmState((s) => ({ ...s, open: false }));
                        updateState((draft) => {
                          const idx = draft.groups.findIndex(
                            (g) => g.id === activeGroup.id
                          );
                          if (idx >= 0) {
                            draft.groups[idx] = createDefaultGroup(
                              activeGroup.id,
                              activeGroup.name,
                              activeGroup.levels,
                              {
                                seasonName: activeGroup.settings.seasonName,
                                brigadeName: activeGroup.settings.brigadeName,
                                startDate: activeGroup.settings.startDate,
                                endDate: activeGroup.settings.endDate,
                                lessonWeekday: activeGroup.settings.lessonWeekday,
                                vacations: activeGroup.settings.vacations,
                                examDate: activeGroup.settings.examDate,
                                normCount: activeGroup.settings.normCount,
                              }
                            );
                          }
                          return draft;
                        });
                        setActiveTab("dashboard");
                        showToast(`${activeGroup.name} is gereset naar een leeg seizoen.`);
                      },
                    },
                  ],
                });
              }}
              onDeleteGroup={() => {
                if (rootState.groups.length <= 1) return;
                setConfirmState({
                  open: true,
                  title: `Lesgroep verwijderen (${activeGroup.name})`,
                  description: `Weet u zeker dat u lesgroep ${activeGroup.name} definitief wilt verwijderen?`,
                  actions: [
                    {
                      label: "Verwijder groep",
                      variant: "danger",
                      onClick: () => {
                        setConfirmState((s) => ({ ...s, open: false }));
                        updateState((draft) => {
                          draft.groups = draft.groups.filter((g) => g.id !== activeGroup.id);
                          draft.activeGroupId = draft.groups[0].id;
                          return draft;
                        });
                        setActiveTab("dashboard");
                        showToast(`Lesgroep "${activeGroup.name}" verwijderd.`);
                      },
                    },
                  ],
                });
              }}
              onDownloadStandaloneAll={async () => {
                try {
                  const file = await downloadStandaloneHtml(rootState);
                  showToast(`Stand-alone HTML gedownload: ${file}`);
                } catch {
                  showToast("Stand-alone HTML kon niet worden aangemaakt.");
                }
              }}
              onDownloadStandaloneGroup={async () => {
                try {
                  const file = await downloadStandaloneHtml(rootState, activeGroup);
                  showToast(`Stand-alone HTML voor ${activeGroup.name} gedownload: ${file}`);
                } catch {
                  showToast("Stand-alone HTML kon niet worden aangemaakt.");
                }
              }}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <SeasonWizardModal
        open={seasonWizardOpen}
        initialMode={seasonWizardMode}
        group={activeGroup}
        onClose={() => setSeasonWizardOpen(false)}
        onConfirm={handleConfirmSeasonWizard}
      />

      <LessonModal
        open={Boolean(activeWeek)}
        group={activeGroup}
        week={activeWeek}
        stats={stats}
        onClose={() => setActiveWeekId(null)}
        onSave={(updatedWeek: LessonWeek, keepOpen?: boolean) => {
          mutateActiveGroup((grp) => {
            const idx = grp.weeks.findIndex((w) => w.id === updatedWeek.id);
            if (idx >= 0) grp.weeks[idx] = updatedWeek;
          });
          if (!keepOpen) {
            setActiveWeekId(null);
            showToast(
              isLessonChecked(updatedWeek.status)
                ? "Leskaart opgeslagen en afgevinkt als gecontroleerd ✓"
                : "Leskaart opgeslagen."
            );
          }
        }}
        onGenerateSingle={(draftWeek: LessonWeek) => {
          const clonedGroup: LessonGroup = JSON.parse(JSON.stringify(activeGroup));
          const idx = clonedGroup.weeks.findIndex((w) => w.id === draftWeek.id);
          if (idx >= 0) clonedGroup.weeks[idx] = draftWeek;
          const res = generateTrainingForWeek(clonedGroup, draftWeek.id);
          const updated = res.group.weeks[idx];
          mutateActiveGroup((grp) => {
            const gIdx = grp.weeks.findIndex((w) => w.id === updated.id);
            if (gIdx >= 0) grp.weeks[gIdx] = updated;
          });
          if (res.chosenNames.length > 0) {
            showToast(`Training gegenereerd: ${res.chosenNames.join(", ")}.`);
          }
          return updated;
        }}
        onPrintWeek={(w) => printWeekCard(activeGroup, w)}
        onDeleteWeek={(weekId) => {
          if (activeGroup.weeks.length <= 1) {
            showToast("Er moet minimaal één les in de jaarplanning staan.");
            return;
          }
          setConfirmState({
            open: true,
            title: "Trainingsles verwijderen",
            description: "Weet u zeker dat u deze les uit de jaarplanning wilt verwijderen?",
            actions: [
              {
                label: "Verwijderen",
                variant: "danger",
                onClick: () => {
                  setConfirmState((s) => ({ ...s, open: false }));
                  mutateActiveGroup((grp) => {
                    grp.weeks = grp.weeks.filter((w) => w.id !== weekId);
                    grp.settings.lessonCount = grp.weeks.length;
                  });
                  setActiveWeekId(null);
                  showToast("Trainingsles verwijderd.");
                },
              },
            ],
          });
        }}
        onNavigateWeek={(nextWeekId) => setActiveWeekId(nextWeekId)}
      />

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        actions={confirmState.actions}
        onClose={() => setConfirmState((s) => ({ ...s, open: false }))}
      />

      {/* Print Container */}
      <section id="print-sheet" aria-hidden="true" />

      {/* Toast Stack */}
      <div className="pointer-events-none fixed right-5 bottom-5 z-50 flex flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto max-w-sm rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-lg"
          >
            {t.message}
          </div>
        ))}
      </div>
      <OfflineIndicator />
    </>
  );
}
