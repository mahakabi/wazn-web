'use client';

import { useId, useState } from 'react';
import { type Locale } from '@/lib/i18n/locale';
import { formatDay, formatInt } from '../lib/format';

interface DailyChartProps {
  readonly title: string;
  readonly days: readonly string[];
  readonly values: readonly number[];
  readonly locale: Locale;
  readonly tableLabel: string;
  readonly chartLabel: string;
  readonly dayLabel: string;
}

const HEIGHT = 168;
const MAX_BAR = 24;
const GAP = 2;
const RADIUS = 4;

/** Rounds the axis top up to a clean number (1, 2, 5 × 10ⁿ). */
function niceMax(value: number): number {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 5, 10].find((candidate) => candidate * power >= value) ?? 10;
  return step * power;
}

/**
 * One series per day as columns: rounded data-end, square at the baseline, 2px gaps,
 * recessive gridlines, hover tooltip, and a table view for the same numbers.
 */
export function DailyChart({
  title,
  days,
  values,
  locale,
  tableLabel,
  chartLabel,
  dayLabel,
}: DailyChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const titleId = useId();
  const max = niceMax(Math.max(...values, 0));
  const ticks = [0, max / 2, max];
  const count = values.length;
  const total = values.reduce((sum, value) => sum + value, 0);

  return (
    <figure aria-labelledby={titleId} className="flex flex-col">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <figcaption id={titleId} className="text-sm font-semibold text-ink">
          {title}
          <span className="num ms-2 font-normal text-ink-3">{formatInt(total)}</span>
        </figcaption>
        <button
          type="button"
          onClick={() => setAsTable((value) => !value)}
          className="text-xs font-medium text-ink-2 hover:text-ink"
        >
          {asTable ? chartLabel : tableLabel}
        </button>
      </div>

      {asTable ? (
        <div className="max-h-[200px] overflow-auto rounded-md border border-line">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-raised text-ink-2">
              <tr>
                <th className="px-3 py-2 text-start font-medium">{dayLabel}</th>
                <th className="px-3 py-2 text-end font-medium">{title}</th>
              </tr>
            </thead>
            <tbody>
              {days.map((day, index) => (
                <tr key={day} className="border-t border-line">
                  <td className="px-3 py-1.5">{formatDay(day, locale)}</td>
                  <td className="num px-3 py-1.5 text-end">{formatInt(values[index] ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative flex gap-2" dir="ltr">
          <div
            className="num flex w-8 shrink-0 flex-col-reverse justify-between text-end text-[11px] text-ink-3"
            style={{ height: HEIGHT }}
          >
            {ticks.map((tick) => (
              <span key={tick} className="-translate-y-1/2 first:translate-y-0">
                {formatInt(tick)}
              </span>
            ))}
          </div>
          <div
            className="relative flex-1"
            style={{ height: HEIGHT }}
            onMouseLeave={() => setHover(null)}
          >
            {ticks.map((tick) => (
              <div
                key={tick}
                className="absolute inset-x-0 border-t border-raised"
                style={{ bottom: `${(tick / max) * 100}%` }}
              />
            ))}
            <div className="absolute inset-0 flex items-end" style={{ gap: GAP }}>
              {values.map((value, index) => (
                <button
                  key={days[index]}
                  type="button"
                  className="group relative flex h-full flex-1 cursor-default items-end justify-center focus:outline-none"
                  onMouseEnter={() => setHover(index)}
                  onFocus={() => setHover(index)}
                  aria-label={`${formatDay(days[index] ?? '', locale)}: ${formatInt(value)}`}
                >
                  <span
                    className={`block w-full transition-colors ${hover === index ? 'bg-ink' : 'bg-mint-600'}`}
                    style={{
                      maxWidth: MAX_BAR,
                      height: `${(value / max) * 100}%`,
                      minHeight: value > 0 ? 2 : 0,
                      borderRadius: `${RADIUS}px ${RADIUS}px 0 0`,
                    }}
                  />
                </button>
              ))}
            </div>
            {hover !== null ? (
              <div
                role="status"
                className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-obsidian px-2.5 py-1.5 text-xs text-on-dark shadow-lg"
                style={{ left: `${((hover + 0.5) / count) * 100}%` }}
              >
                <span className="text-on-dark-2">{formatDay(days[hover] ?? '', locale)}</span>{' '}
                <span className="num font-semibold">{formatInt(values[hover] ?? 0)}</span>
              </div>
            ) : null}
          </div>
        </div>
      )}
      {!asTable ? (
        <div className="num mt-2 flex justify-between ps-10 text-[11px] text-ink-3" dir="ltr">
          <span>{formatDay(days[0] ?? '', locale)}</span>
          <span>{formatDay(days[Math.floor(count / 2)] ?? '', locale)}</span>
          <span>{formatDay(days[count - 1] ?? '', locale)}</span>
        </div>
      ) : null}
    </figure>
  );
}
