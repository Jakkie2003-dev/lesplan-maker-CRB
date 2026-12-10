import React, { useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Download, Monitor, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";

interface PWAInstallButtonProps {
  variant?: "header" | "settings";
  onDownloadOfflineHtml?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = "header",
  onDownloadOfflineHtml,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [guideMode, setGuideMode] = useState<null | "ios" | "windows">(null);

  const isStandaloneFile =
    typeof window !== "undefined" &&
    (window.location.protocol === "file:" ||
      Capacitor.isNativePlatform() ||
      Boolean(document.getElementById("lifesaver-standalone-marker")));

  if (isStandaloneFile) {
    return null;
  }

  if (isInstalled) {
    if (variant === "settings") {
      return (
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
          <Monitor className="h-3.5 w-3.5" />
          <span>Al geïnstalleerd als app op dit apparaat ✓</span>
        </div>
      );
    }
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    if (isIOS) {
      setGuideMode("ios");
      return;
    }
    setGuideMode("windows");
  };

  const buttonLabel =
    variant === "settings"
      ? isInstallable
        ? "Installeer als Windows-app (Edge / Chrome)"
        : "Installeer op Windows PC (uitleg)"
      : "Download voor PC";

  return (
    <>
      {variant === "header" ? (
        isInstallable || isIOS ? (
          <button
            type="button"
            onClick={handleClick}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-[#e25718]" />
            <span>{isIOS ? "Installeer app" : buttonLabel}</span>
          </button>
        ) : null
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0f172a] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
        >
          <Monitor className="h-3.5 w-3.5" />
          <span>{buttonLabel}</span>
        </button>
      )}

      {guideMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setGuideMode(null);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-bold text-slate-900">
                {guideMode === "ios"
                  ? "Installeren op iPhone / iPad"
                  : "Installeren op Windows PC"}
              </h3>
              <button
                type="button"
                onClick={() => setGuideMode(null)}
                aria-label="Sluiten"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {guideMode === "ios" ? (
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-600">
                <li>
                  Tik in Safari op de <strong>Deel</strong>-knop onderin of bovenin de balk.
                </li>
                <li>
                  Scrol omlaag en tik op <strong>Zet op beginscherm</strong>.
                </li>
              </ol>
            ) : (
              <div className="mt-3 space-y-3 text-sm text-slate-600">
                <p>
                  U kunt de jaarplanner op twee manieren op een <strong>Windows 10/11 PC</strong>{" "}
                  gebruiken:
                </p>
                <ol className="list-decimal space-y-1.5 pl-5 text-xs text-slate-700">
                  <li>
                    <strong>Als losse Windows-app (Edge of Chrome):</strong> open deze webpagina in
                    een eigen browservenster (buiten een preview-venster) en klik rechts in de
                    adresbalk op het icoon <strong>App installeren</strong> (of menu{" "}
                    <strong>Apps &rarr; Deze site als app installeren</strong>). De app verschijnt
                    dan in het Windows Startmenu en kan aan de taakbalk worden vastgemaakt.
                  </li>
                  <li>
                    <strong>Als offline bestand op uw bureaublad:</strong> download het
                    stand-alone HTML-bestand en dubbelklik erop op uw Windows PC om de complete
                    planner zonder internet te gebruiken.
                  </li>
                </ol>
              </div>
            )}

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              {guideMode === "windows" && onDownloadOfflineHtml && (
                <button
                  type="button"
                  onClick={() => {
                    onDownloadOfflineHtml();
                    setGuideMode(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#e25718] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#f26522]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download offline bestand (.html)</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setGuideMode(null)}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Sluiten
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
