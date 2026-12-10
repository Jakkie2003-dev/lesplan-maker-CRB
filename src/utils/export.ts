import { LEVEL_META, PERIOD_INFO } from "../data/protocols";
import { LessonGroup, LessonWeek } from "../types";
import {
  formatDateNL,
  getIsoWeekNumber,
  getPeriodForLesson,
  getTodayIsoDate,
  sortWeeksChronologically,
} from "./dates";
import {
  formatLevelsFull,
  getPrimaryLevelId,
  getStatusLabel,
  isLessonChecked,
  isLessonClothed,
  normalizeLevels,
} from "./planner";

function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function downloadFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildWeekCardHtml(
  group: LessonGroup,
  week: LessonWeek,
  options?: { titlePrefix?: string }
): string {
  const groupLevels = normalizeLevels(group.levels);
  const activeLessonLevels =
    week.targetLevels && week.targetLevels.length > 0
      ? normalizeLevels(week.targetLevels)
      : groupLevels;
  const primaryMeta = LEVEL_META[getPrimaryLevelId(activeLessonLevels)];
  const sorted = sortWeeksChronologically(group.weeks);
  const wIdx = Math.max(0, sorted.findIndex((w) => w.id === week.id));
  const isoWeek = getIsoWeekNumber(week.date);
  const period = getPeriodForLesson(week, wIdx, sorted.length, group.settings);
  const selectedObjs = primaryMeta.parts.filter((p) => (week.examParts || []).includes(p.id));

  const weekIndex = wIdx + 1;
  const trainers = group.settings.trainers || "-";
  const startTime = group.settings.startTime || "19:00";
  const duration = Number(group.settings.durationMinutes) || 60;
  const clothedWeek = isLessonClothed(week, group);

  const partRows = selectedObjs.length
    ? selectedObjs
        .map((p) => {
          const protoLines = activeLessonLevels
            .map((lid) => {
              const lp = LEVEL_META[lid].parts.find((item) => item.id === p.id) || p;
              const prefix =
                activeLessonLevels.length > 1
                  ? `<span style="font-size:7.5pt;font-weight:700;color:#1d4ed8;">${escapeHtml(LEVEL_META[lid].shortName)}</span> `
                  : "";
              return `<div>${prefix}${escapeHtml(lp.protocol)}</div>`;
            })
            .join("");
          return `
            <tr>
              <td style="width:24px;text-align:center;font-weight:700;color:#64748b;">${p.id}</td>
              <td><strong>${escapeHtml(p.name)}</strong></td>
              <td style="white-space:nowrap;font-size:8pt;color:#334155;">${escapeHtml(p.attire)}</td>
              <td>${protoLines}</td>
            </tr>
          `;
        })
        .join("")
    : `<tr><td colspan="4" style="text-align:center;color:#64748b;">Nog geen examenonderdelen geselecteerd</td></tr>`;

  const titlePrefix = options?.titlePrefix || `${group.name} - Training`;

  return `
    <div class="compact-header">
      <div>
        <h1>${escapeHtml(titlePrefix)}</h1>
        <div class="compact-sub">${escapeHtml(group.settings.seasonName)} &middot; ${escapeHtml(formatLevelsFull(activeLessonLevels))} &middot; Les ${weekIndex} van ${sorted.length}</div>
      </div>
      <div class="compact-header-right">
        <div><strong>Week ${escapeHtml(isoWeek)}</strong></div>
        <div>${escapeHtml(formatDateNL(week.date))} &middot; ${escapeHtml(PERIOD_INFO[period].short)}</div>
        <div>Status: ${escapeHtml(getStatusLabel(week.status))}</div>
      </div>
    </div>

    <div class="compact-meta-grid">
      <div class="compact-meta"><span class="k">Datum</span><span class="v">${escapeHtml(formatDateNL(week.date))}</span></div>
      <div class="compact-meta"><span class="k">Tijd</span><span class="v">${escapeHtml(startTime)} &middot; ${duration} min</span></div>
      <div class="compact-meta"><span class="k">Trainers</span><span class="v">${escapeHtml(trainers)}</span></div>
      <div class="compact-meta"><span class="k">Kleding</span><span class="v">${clothedWeek ? "Met kleding" : "Zwemkleding"}</span></div>
    </div>

    <div class="compact-theme">Thema: ${escapeHtml(week.theme || "Nog geen lesthema ingesteld")}</div>

    <div class="compact-section">
      <h2>Inzwemmen</h2>
      <ul class="compact-list">
        ${(week.warmup || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("") || "<li>-</li>"}
      </ul>
      ${week.warmupNotes ? `<div class="compact-text" style="margin-top:3px;color:#475569;"><em>Opmerking:</em> ${escapeHtml(week.warmupNotes)}</div>` : ""}
    </div>

    <div class="compact-section">
      <h2>Examenonderdelen</h2>
      <table class="compact-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Onderdeel</th>
            <th>Kleding</th>
            <th>Uitvoering</th>
          </tr>
        </thead>
        <tbody>${partRows}</tbody>
      </table>
    </div>

    <div class="compact-two-col">
      <div class="compact-section">
        <h2>Conditie</h2>
        <p class="compact-text">${escapeHtml(week.extra?.conditie || "-")}</p>
      </div>
      <div class="compact-section">
        <h2>Herhalingen &amp; theorie</h2>
        <p class="compact-text">${escapeHtml(week.extra?.herhalingen || "-")}</p>
      </div>
    </div>

    <div class="compact-section" style="margin-top:9px;">
      <h2>Eindspel</h2>
      <p class="compact-text">${escapeHtml(week.eindspel || "-")}</p>
    </div>

    <div class="compact-footer">
      <span>${escapeHtml(group.settings.brigadeName)}</span>
      <span>Gegenereerd op ${escapeHtml(formatDateNL(getTodayIsoDate()))}</span>
    </div>
  `;
}

export function printWeekCard(group: LessonGroup, week: LessonWeek): void {
  const sheet = document.getElementById("print-sheet");
  if (!sheet) return;
  sheet.innerHTML = buildWeekCardHtml(group, week);
  window.print();
}

export function printAllWeekCards(group: LessonGroup): number {
  const sorted = sortWeeksChronologically(group.weeks);
  if (sorted.length === 0) return 0;
  const sheet = document.getElementById("print-sheet");
  if (!sheet) return 0;
  sheet.innerHTML = sorted
    .map(
      (week, idx) => `
        <div class="print-lesson-page">
          ${buildWeekCardHtml(group, week, { titlePrefix: `${group.name} - Leskaart ${idx + 1}` })}
        </div>
      `
    )
    .join("");
  window.print();
  return sorted.length;
}

export function printYearPlan(group: LessonGroup): void {
  const levels = normalizeLevels(group.levels);
  const primaryMeta = LEVEL_META[getPrimaryLevelId(levels)];
  const sorted = sortWeeksChronologically(group.weeks);
  const rows = sorted
    .map((w, idx) => {
      const isoWeek = getIsoWeekNumber(w.date);
      const partNames = (w.examParts || [])
        .map((id) => {
          const p = primaryMeta.parts.find((ep) => ep.id === id);
          return p ? `${p.id}. ${p.name}` : "";
        })
        .filter(Boolean)
        .join(", ");
      return `
        <tr>
          <td>Week ${escapeHtml(isoWeek)} (Les ${idx + 1})</td>
          <td>${escapeHtml(formatDateNL(w.date))}</td>
          <td>${escapeHtml(w.theme || "-")}</td>
          <td>${escapeHtml(partNames || "-")}</td>
          <td>${escapeHtml(getStatusLabel(w.status))}</td>
        </tr>
      `;
    })
    .join("");

  const sheet = document.getElementById("print-sheet");
  if (!sheet) return;
  sheet.innerHTML = `
    <div class="print-header">
      <div>
        <h1>${escapeHtml(group.name)} · Jaarplanning</h1>
        <div style="font-size:10.5pt;color:#334155;">${escapeHtml(group.settings.seasonName)} · ${escapeHtml(group.settings.brigadeName)} (${escapeHtml(formatLevelsFull(levels))})</div>
      </div>
      <div class="print-meta">
        <div>Periode: ${escapeHtml(formatDateNL(group.settings.startDate))} t/m ${escapeHtml(formatDateNL(group.settings.endDate))}</div>
        <div>Totaal: ${sorted.length} lessen</div>
      </div>
    </div>
    <table class="print-table">
      <thead>
        <tr>
          <th>Week</th>
          <th>Datum</th>
          <th>Thema van de les</th>
          <th>Examenonderdelen</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
  window.print();
}

export function exportYearPlanCsv(group: LessonGroup): void {
  const levels = normalizeLevels(group.levels);
  const primaryMeta = LEVEL_META[getPrimaryLevelId(levels)];
  const sorted = sortWeeksChronologically(group.weeks);
  const sep = ";";
  const escCsv = (val: unknown) => `"${String(val || "").replace(/"/g, '""')}"`;

  const headers = [
    "Lesgroep",
    "Opleidingen",
    "Lesnummer",
    "Weeknummer",
    "Datum",
    "Periode",
    "Thema",
    "Status",
    "Examenonderdelen",
    "Inzwemmen",
    "Toelichting hoofdonderdeel",
    "Conditie",
    "Herhalingen",
    "Eindspel",
  ];

  const lines = [headers.map(escCsv).join(sep)];
  sorted.forEach((w, idx) => {
    const period = getPeriodForLesson(w, idx, sorted.length, group.settings);
    const lessonLevels =
      w.targetLevels && w.targetLevels.length > 0 ? normalizeLevels(w.targetLevels) : levels;
    const parts = (w.examParts || [])
      .map((id) => {
        const p = primaryMeta.parts.find((ep) => ep.id === id);
        return p ? `${p.id}. ${p.name}` : "";
      })
      .filter(Boolean)
      .join(" | ");

    const row = [
      group.name,
      formatLevelsFull(lessonLevels),
      idx + 1,
      getIsoWeekNumber(w.date),
      w.date,
      PERIOD_INFO[period].name,
      w.theme,
      getStatusLabel(w.status),
      parts,
      (w.warmup || []).join(" | "),
      w.mainNotes || "",
      w.extra?.conditie || "",
      w.extra?.herhalingen || "",
      w.eindspel || "",
    ];
    lines.push(row.map(escCsv).join(sep));
  });

  const slug =
    group.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "lifesaver";
  downloadFile(`${slug}-jaarplanning.csv`, "\uFEFF" + lines.join("\r\n"), "text/csv;charset=utf-8;");
}

export function exportSeasonExcel(group: LessonGroup): boolean {
  const matrix = document.querySelector(".matrix-panel");
  const table = matrix?.querySelector("table.matrix-table") as HTMLTableElement | null;
  if (!table) return false;

  const cellHtml = (cell: HTMLTableCellElement, row: HTMLTableRowElement) => {
    const cls = cell.classList;
    const isHeader = cell.tagName === "TH";
    let bg = "#ffffff";
    let color = "#0f172a";
    let weight = "normal";
    if (cls.contains("matrix-col-num") || cls.contains("matrix-col-desc")) {
      bg = "#f8fafc";
      weight = "bold";
    }
    if (row.classList.contains("is-below-target-row") && (cls.contains("matrix-col-num") || cls.contains("matrix-col-desc"))) {
      bg = "#fff1e6";
    } else if (row.classList.contains("is-on-target-row") && (cls.contains("matrix-col-num") || cls.contains("matrix-col-desc"))) {
      bg = "#f0fdf4";
    }
    if (cls.contains("matrix-date-th")) {
      bg = cls.contains("is-exam-col")
        ? "#dc2626"
        : cls.contains("is-vacation-col")
        ? "#bbf7d0"
        : cls.contains("is-current-col")
        ? "#f59e0b"
        : "#e89c54";
      color = cls.contains("is-exam-col") ? "#ffffff" : cls.contains("is-vacation-col") ? "#14532d" : "#0f172a";
      weight = "bold";
    }
    if (cls.contains("is-exam-col")) {
      bg = "#ef4444";
      color = "#ffffff";
    } else if (cls.contains("is-vacation-col")) {
      bg = cls.contains("is-active-gepland") || cls.contains("is-active-uitgevoerd") ? "#bbf7d0" : "#ecfdf3";
    } else if (cls.contains("is-active-gepland")) {
      bg = "#dbeafe";
      color = "#1d4ed8";
      weight = "bold";
    } else if (cls.contains("is-active-uitgevoerd")) {
      bg = "#dcfce7";
      color = "#15803d";
      weight = "bold";
    } else if (cls.contains("is-sub-active-gepland")) {
      bg = "#eff6ff";
      color = "#3b82f6";
    } else if (cls.contains("is-sub-active-uitgevoerd")) {
      bg = "#f0fdf4";
      color = "#15803d";
    } else if (cls.contains("is-clothed-col")) {
      bg = "#fef9c3";
    } else if (row.classList.contains("is-below-target-row") && cls.contains("matrix-cell")) {
      bg = "#fff7ed";
    }
    if (isHeader && !cls.contains("matrix-date-th")) {
      bg = "#ffffff";
      color = "#334155";
      weight = "bold";
    }

    let text = (cell.innerText || cell.textContent || "").replace(/\s+/g, " ").trim();
    if (cell.classList.contains("matrix-date-th")) {
      const dateText = (cell.querySelector(".matrix-date-text") as HTMLElement | null)?.innerText || text;
      text = dateText.replace(/\s+/g, " ").trim();
    }
    const align =
      cls.contains("matrix-cell") || cls.contains("matrix-col-num") || cls.contains("matrix-date-th")
        ? "center"
        : "left";
    const borderRight = cls.contains("matrix-col-desc") ? "2px solid #334155" : "1px solid #64748b";
    const style = `background-color:${bg};color:${color};font-family:Arial,sans-serif;font-size:10pt;font-weight:${weight};text-align:${align};vertical-align:middle;border-right:${borderRight};border-bottom:1px solid #64748b;padding:4px 6px;white-space:normal;`;
    const tag = isHeader ? "th" : "td";
    return `<${tag} style="${style}"${cell.colSpan > 1 ? ` colspan="${cell.colSpan}"` : ""}>${escapeHtml(text)}</${tag}>`;
  };

  const rowsHtml = Array.from(table.rows)
    .map((row) => `<tr>${Array.from(row.cells).map((cell) => cellHtml(cell, row)).join("")}</tr>`)
    .join("");

  const html = `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;color:#0f172a}table{border-collapse:collapse;table-layout:fixed}</style></head><body><table><tr><td colspan="${table.rows[0]?.cells.length || 2}" style="font-size:15pt;font-weight:bold;padding:6px;">${escapeHtml(group.settings.seasonName)} — ${escapeHtml(group.name)}</td></tr></table><table>${rowsHtml}</table></body></html>`;
  const slug =
    group.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "lifesaver";
  downloadFile(`${slug}-seizoentabel.xls`, "\uFEFF" + html, "application/vnd.ms-excel;charset=utf-8;");
  return true;
}

export function printSeasonMatrix(group: LessonGroup): boolean {
  const source = document.querySelector(".matrix-panel");
  const sheet = document.getElementById("print-sheet");
  if (!source || !sheet) return false;

  const clone = source.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("input, button").forEach((el) => {
    const span = document.createElement("span");
    span.textContent = (el as HTMLInputElement).value || el.textContent || "";
    el.replaceWith(span);
  });

  sheet.innerHTML = `
    <div class="print-header">
      <div>
        <h1>${escapeHtml(group.name)} · Seizoentabel</h1>
        <div style="font-size:10pt;color:#334155;">${escapeHtml(group.settings.seasonName)} · ${escapeHtml(group.settings.brigadeName)}</div>
      </div>
      <div class="print-meta">
        ${escapeHtml(formatDateNL(group.settings.startDate))} t/m ${escapeHtml(formatDateNL(group.settings.endDate))}
        ${group.settings.examDate ? `<br><strong style="color:#991b1b;">Examen: ${escapeHtml(formatDateNL(group.settings.examDate))}</strong>` : ""}
      </div>
    </div>
  `;
  const wrapper = document.createElement("div");
  wrapper.className = "print-matrix-wrap";
  wrapper.appendChild(clone);
  sheet.appendChild(wrapper);
  window.print();
  return true;
}
