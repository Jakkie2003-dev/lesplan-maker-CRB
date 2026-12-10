import React from "react";
import { X } from "lucide-react";

export interface ConfirmAction {
  label: string;
  variant?: "primary" | "secondary" | "danger";
  onClick: () => void;
}

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  actions: ConfirmAction[];
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  actions,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <h2 id="confirm-modal-title" className="text-base font-bold text-slate-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Sluiten"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#f26522] text-white hover:bg-[#e25718]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5 py-4 text-sm text-slate-700">{description}</div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-200"
          >
            Annuleren
          </button>
          <div className="flex flex-wrap gap-2">
            {actions.map((act, i) => {
              const cls =
                act.variant === "danger"
                  ? "border border-red-200 bg-white text-red-700 hover:bg-red-50"
                  : act.variant === "secondary"
                  ? "border border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                  : "bg-[#e25718] text-white hover:bg-[#f26522]";
              return (
                <button
                  key={i}
                  type="button"
                  onClick={act.onClick}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold ${cls}`}
                >
                  {act.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
