'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { format } from '@/lib/i18n/locale';
import { getRunLog } from '../api/discovery-actions';
import { type LiveEvent } from '../api/discovery-types';

type Copy = Dictionary['admin']['discover'];

const POLL_MS = 1200;

function host(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function clock(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function Icon({ path, className = '' }: { readonly path: string; readonly className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-4 w-4 shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

const ICON = {
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm10 17-5.2-5.2',
  pin: 'M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  page: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Zm0 0v5h5',
  spark: 'M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.5 2.5m7 7L18 18M6 18l2.5-2.5m7-7L18 6',
  check: 'M20 6 9 17l-5-5',
  alert:
    'M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z',
};

function Row({ event, copy }: { readonly event: LiveEvent; readonly copy: Copy }) {
  const live = copy.live;
  switch (event.type) {
    case 'city':
      return (
        <li className="feed-in mt-3 flex items-center gap-2 text-sm font-semibold first:mt-0">
          <Icon path={ICON.pin} className="text-brand-text" />
          {event.city}
        </li>
      );
    case 'note':
      return (
        <li className="feed-in ms-6 text-sm italic text-ink-2" dir="auto">
          {event.text}
        </li>
      );
    case 'search':
      return (
        <li className="feed-in ms-6 flex items-start gap-2 text-sm">
          <Icon path={ICON.search} className="mt-0.5 text-ink-3" />
          <span>
            <span className="text-ink-3">{live.searched} </span>
            <span className="font-medium">
              “<bdi>{event.query}</bdi>”
            </span>
          </span>
        </li>
      );
    case 'pages':
      return (
        <li className="feed-in ms-6 flex flex-col gap-1.5">
          <span className="flex items-center gap-2 text-xs text-ink-3">
            <Icon path={ICON.page} className="h-3.5 w-3.5" />
            {format(live.reading, { count: event.pages.length })}
          </span>
          <span className="ms-5 flex flex-wrap gap-1.5">
            {event.pages.map((page) => (
              <a
                key={page.url}
                href={page.url}
                target="_blank"
                rel="noreferrer"
                title={page.title}
                className="max-w-[220px] truncate rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs text-ink-2 hover:border-ink-3 hover:text-ink"
              >
                {host(page.url)}
              </a>
            ))}
          </span>
        </li>
      );
    case 'found':
      return (
        <li className="feed-in ms-6 flex flex-wrap items-center gap-2 rounded-md bg-mint-soft px-3 py-1.5 text-sm">
          <Icon path={ICON.spark} className="text-brand-text" />
          <span className="rounded-full bg-obsidian px-2 py-0.5 text-[11px] font-semibold text-mint">
            {copy.kinds[event.kind]}
          </span>
          <span className="font-semibold" dir="auto">
            {event.gymName}
          </span>
          {event.detail ? <span className="num text-ink-2">{event.detail}</span> : null}
        </li>
      );
    case 'skipped':
      return (
        <li className="feed-in ms-6 text-xs text-ink-3">
          {format(live.skipped, { count: event.count })}
        </li>
      );
    case 'error':
      return (
        <li className="feed-in ms-6 flex items-start gap-2 text-sm text-danger">
          <Icon path={ICON.alert} className="mt-0.5" />
          {event.text}
        </li>
      );
    case 'done':
      return (
        <li className="feed-in mt-3 flex items-center gap-2 text-sm font-semibold text-brand-text">
          <Icon path={ICON.check} />
          {format(live.done, { added: event.added })}
        </li>
      );
  }
}

/**
 * Shows the engine at work: each search, the pages it reads and what it finds, as it happens.
 * Polls the run's log; when the run ends, the review list below is refreshed.
 */
export function LiveSearch({
  runId,
  startedAt,
  finished: initiallyFinished,
  copy,
}: {
  readonly runId: string;
  readonly startedAt: string;
  readonly finished: boolean;
  readonly copy: Copy;
}) {
  const live = copy.live;
  const router = useRouter();
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [finished, setFinished] = useState(initiallyFinished);
  const [now, setNow] = useState(() => Date.now());
  const feed = useRef<HTMLOListElement>(null);
  const count = useRef(0);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const poll = async (): Promise<void> => {
      const result = await getRunLog(runId, count.current);
      if (stopped) return;
      if (result.ok) {
        if (result.data.events.length > 0) {
          count.current += result.data.events.length;
          setEvents((previous) => [...previous, ...result.data.events]);
        }
        if (result.data.finished) {
          setFinished(true);
          if (!initiallyFinished) router.refresh();
          return;
        }
      }
      timer = setTimeout(() => void poll(), POLL_MS);
    };
    void poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [runId, initiallyFinished, router]);

  useEffect(() => {
    if (finished) return;
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, [finished]);

  useEffect(() => {
    const list = feed.current;
    if (list !== null && !initiallyFinished) list.scrollTop = list.scrollHeight;
  }, [events, initiallyFinished]);

  const stats = useMemo(
    () => ({
      searches: events.filter((event) => event.type === 'search').length,
      pages: events.reduce(
        (sum, event) => sum + (event.type === 'pages' ? event.pages.length : 0),
        0,
      ),
      found: events.filter((event) => event.type === 'found').length,
    }),
    [events],
  );
  const lastAt = events.at(-1)?.at;
  const elapsed = (finished && lastAt ? Date.parse(lastAt) : now) - Date.parse(startedAt);

  return (
    <section
      className="overflow-hidden rounded-xl border border-line bg-surface"
      aria-live="polite"
    >
      <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            {finished ? null : (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint-600 opacity-60" />
            )}
            <span
              className={`relative inline-flex h-3 w-3 rounded-full ${finished ? 'bg-ink-3' : 'bg-mint-600'}`}
            />
          </span>
          <div>
            <p className="font-semibold">{finished ? live.finished : live.searching}</p>
            <p className="num text-xs text-ink-3">{clock(elapsed)}</p>
          </div>
        </div>
        <dl className="num flex gap-5 text-center">
          {(
            [
              [live.searches, stats.searches],
              [live.pages, stats.pages],
              [live.found, stats.found],
            ] as const
          ).map(([label, value]) => (
            <div key={label}>
              <dd className="text-lg font-bold leading-none">{value}</dd>
              <dt className="mt-1 text-[11px] text-ink-3">{label}</dt>
            </div>
          ))}
        </dl>
        {finished ? null : (
          <span className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-line">
            <span className="scan-bar block h-full w-1/3 bg-mint-600" />
          </span>
        )}
      </div>
      <ol ref={feed} className="flex max-h-[420px] flex-col gap-2 overflow-y-auto px-5 py-4">
        {events.length === 0 ? (
          <li className="text-sm text-ink-3">{live.starting}</li>
        ) : (
          events.map((event, index) => (
            // Events are append-only, so the index is a stable key.
            // eslint-disable-next-line react/no-array-index-key
            <Row key={index} event={event} copy={copy} />
          ))
        )}
        {finished ? null : (
          <li className="ms-6 flex items-center gap-1 text-ink-3" aria-hidden="true">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-3 [animation-delay:-0.3s]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-3 [animation-delay:-0.15s]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-3" />
          </li>
        )}
      </ol>
    </section>
  );
}
