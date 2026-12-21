import type { ReactNode } from 'react'

export interface TimelineEntry {
  key: string
  dates: string
  title: string
  points: readonly string[]
  /** The role she holds now: its dot is gold and filled. */
  current?: boolean
}

/**
 * A vertical list of roles, newest first, each with its dates, title and
 * points. A line runs down the left with a dot per role. Presentational only.
 */
export function Timeline({ entries, label }: { entries: readonly TimelineEntry[]; label?: ReactNode }) {
  return (
    <ol aria-label={typeof label === 'string' ? label : undefined} className="m-0 list-none p-0">
      {entries.map((entry) => (
        <li
          key={entry.key}
          data-current={entry.current ? '' : undefined}
          className="relative border-l border-c-ink/25 pb-10 pl-8 last:border-l-transparent last:pb-0"
        >
          <span
            aria-hidden
            className={`absolute -left-[7px] top-1.5 h-3.5 w-3.5 rounded-full border-2 ${
              entry.current ? 'border-c-gold bg-c-gold shadow-[0_0_14px_var(--c-gold)]' : 'border-c-ink/45 bg-c-bg'
            }`}
          />
          <p className="m-0 font-mono text-[12px] uppercase tracking-[0.18em] text-c-muted">{entry.dates}</p>
          <h3 className="mt-1 font-display text-2xl font-semibold text-c-ink">{entry.title}</h3>
          <ul className="m-0 mt-3 grid list-disc gap-2 pl-5 text-[15px] leading-relaxed text-c-muted marker:text-c-gold">
            {entry.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}
