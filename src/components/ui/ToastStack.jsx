import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";
import { useToast } from "../../context/ToastContext";

const VARIANT = {
  success: {
    icon: CheckCircle2,
    ring: "border-forest/25",
    iconColor: "text-forest",
    bar: "bg-forest",
  },
  error: {
    icon: AlertTriangle,
    ring: "border-rust/30",
    iconColor: "text-rust",
    bar: "bg-rust",
  },
  info: {
    icon: Info,
    ring: "border-gold/40",
    iconColor: "text-gold-deep",
    bar: "bg-gold",
  },
};

export default function ToastStack() {
  const { toasts, dismiss } = useToast();

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm sm:top-6 sm:right-6">
      {toasts.map((t) => {
        const v = VARIANT[t.variant] || VARIANT.success;
        const Icon = v.icon;
        return (
          <div
            key={t.id}
            role="status"
            className={`animate-slide-in relative overflow-hidden flex items-start gap-3 rounded-lg border ${v.ring} bg-surface shadow-pop pl-3.5 pr-2 py-3`}
          >
            <span className={`absolute left-0 top-0 h-full w-1 ${v.bar}`} aria-hidden="true" />
            <Icon className={`size-4.5 mt-0.5 shrink-0 ${v.iconColor}`} strokeWidth={2} />
            <p className="text-sm text-ink leading-snug pt-0.5 font-medium">{t.message}</p>
            <button
              onClick={() => dismiss(t.id)}
              className="ml-auto shrink-0 p-1 rounded text-ink-faint hover:text-ink hover:bg-canvas transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="size-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
