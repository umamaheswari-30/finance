import { useEffect, useRef } from "react";
import { AlertTriangle } from "lucide-react";

export default function ConfirmModal({ open, title, description, confirmLabel = "Delete", onConfirm, onCancel }) {
  const confirmRef = useRef(null);

  useEffect(() => {
    if (open) confirmRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onCancel();
    };
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px] animate-in-up"
        onClick={onCancel}
        aria-hidden="true"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="relative bg-surface rounded-2xl border border-rule shadow-pop max-w-sm w-full p-6 animate-in-up"
      >
        <div className="size-10 rounded-full bg-rust-soft flex items-center justify-center mb-4">
          <AlertTriangle className="size-5 text-rust" strokeWidth={2} />
        </div>
        <h2 id="confirm-title" className="font-display text-lg font-semibold text-ink mb-1.5">
          {title}
        </h2>
        <p className="text-sm text-ink-soft leading-relaxed mb-6">{description}</p>
        <div className="flex gap-2 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm font-medium text-ink-soft hover:bg-canvas transition-colors"
          >
            Cancel
          </button>
          <button
            ref={confirmRef}
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-rust hover:bg-[#9c4630] transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
