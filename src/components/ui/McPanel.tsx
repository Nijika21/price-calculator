import type { ReactNode } from 'react';

interface McPanelProps {
  title?: string;
  subtitle?: string;
  iconSrc?: string;
  rightSlot?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function McPanel({
  title,
  subtitle,
  iconSrc,
  rightSlot,
  children,
  className = '',
}: McPanelProps) {
  return (
    <section className={`mc-panel p-4 sm:p-5 min-w-0 ${className}`}>
      {title ? (
        <header className="mb-3.5">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              {iconSrc ? (
                <span className="mc-slot w-8 h-8 mt-0.5">
                  <img src={iconSrc} alt="" aria-hidden="true" className="w-5 h-5 px-art" />
                </span>
              ) : null}
              <div className="min-w-0 flex-1">
                <h2 className="mc-heading text-[14px] sm:text-[15px] font-bold leading-tight">
                  {title}
                </h2>
                {subtitle ? (
                  <p className="text-[12px] text-[var(--mc-muted)] mt-0.5 leading-snug">
                    {subtitle}
                  </p>
                ) : null}
              </div>
            </div>
            {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
          </div>
          <div className="mc-divider mt-3" />
        </header>
      ) : null}
      {children}
    </section>
  );
}
