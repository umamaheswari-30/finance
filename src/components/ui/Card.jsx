export default function Card({ as: Tag = "div", className = "", children, ...rest }) {
  return (
    <Tag
      className={`bg-surface border border-rule rounded-2xl shadow-card ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({ eyebrow, title, action, className = "" }) {
  return (
    <div className={`flex items-start justify-between gap-3 px-5 pt-5 ${className}`}>
      <div>
        {eyebrow && (
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint mb-1">
            {eyebrow}
          </p>
        )}
        {title && <h3 className="font-display text-base font-semibold text-ink">{title}</h3>}
      </div>
      {action}
    </div>
  );
}
