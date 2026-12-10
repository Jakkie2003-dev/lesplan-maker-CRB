import { LessonGroup, RootState } from "../types";
import { downloadFile } from "./export";

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function escapeTitle(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function injectEmbeddedStateIntoHtml(html: string, exportState: RootState, title: string): string {
  const exportPayload = {
    exportId: `exp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    state: exportState,
  };
  const safeJson = safeJsonForScript(exportPayload);

  let updated = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeTitle(title)}</title>`
  );

  const closeScript = "<" + "/script>";
  const closeHead = "<" + "/head>";
  const markerRegex = new RegExp(
    '<script\\s+type="application\\/json"\\s+id="lifesaver-embedded-state">[\\s\\S]*?' +
      "<" +
      "\\/script>",
    "i"
  );
  const replacement = `<script type="application/json" id="lifesaver-embedded-state">${safeJson}${closeScript}`;
  if (markerRegex.test(updated)) {
    updated = updated.replace(markerRegex, () => replacement);
  } else {
    updated = updated.replace(new RegExp("<" + "\\/head>", "i"), () => `${replacement}\n${closeHead}`);
  }
  return updated;
}

function serializeCurrentStandaloneDom(exportState: RootState, title: string): string {
  const clone = document.documentElement.cloneNode(true) as HTMLElement;
  const rootEl = clone.querySelector("#root");
  if (rootEl) rootEl.innerHTML = "";
  const printEl = clone.querySelector("#print-sheet");
  if (printEl) printEl.innerHTML = "";
  const titleEl = clone.querySelector("title");
  if (titleEl) titleEl.textContent = title;

  const exportPayload = {
    exportId: `exp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    state: exportState,
  };
  const safeJson = safeJsonForScript(exportPayload);

  let dataEl = clone.querySelector("#lifesaver-embedded-state");
  if (!dataEl) {
    dataEl = document.createElement("script");
    dataEl.setAttribute("type", "application/json");
    dataEl.setAttribute("id", "lifesaver-embedded-state");
    clone.querySelector("body")?.prepend(dataEl);
  }
  dataEl.textContent = safeJson;

  return `<!DOCTYPE html>\n${clone.outerHTML}`;
}

export async function downloadStandaloneHtml(
  state: RootState,
  singleGroup?: LessonGroup
): Promise<string> {
  const exportState: RootState = singleGroup
    ? {
        activeGroupId: singleGroup.id,
        groups: [singleGroup],
      }
    : state;

  const slugSource = singleGroup ? singleGroup.name : "lifesaver-jaarplanner";
  const slug =
    slugSource
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "lifesaver-jaarplanner";
  const filename = singleGroup
    ? `${slug}-standalone.html`
    : "lifesaver-jaarplanner-standalone.html";
  const docTitle = singleGroup
    ? `Lifesaver Jaarplanner · ${singleGroup.name}`
    : "Lifesaver 1, 2 & 3 Jaarplanner";

  const isRunningStandalone =
    Boolean(document.getElementById("lifesaver-standalone-marker")) ||
    window.location.protocol === "file:";

  let htmlContent: string;
  if (isRunningStandalone) {
    htmlContent = serializeCurrentStandaloneDom(exportState, docTitle);
  } else {
    const res = await fetch("/standalone-template.html", { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`Stand-alone template kon niet worden geladen (${res.status}).`);
    }
    const templateHtml = await res.text();
    if (!templateHtml.includes("lifesaver-standalone-marker")) {
      throw new Error("Stand-alone HTML-sjabloon is ongeldig.");
    }
    htmlContent = injectEmbeddedStateIntoHtml(templateHtml, exportState, docTitle);
  }

  downloadFile(filename, htmlContent, "text/html;charset=utf-8;");
  return filename;
}
