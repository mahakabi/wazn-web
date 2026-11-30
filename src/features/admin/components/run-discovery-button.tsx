'use client';

import { useState, useTransition } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { runDiscovery } from '../api/discovery-actions';
import { LiveSearch } from './live-search';

type Copy = Dictionary['admin']['discover'];

interface Run {
  readonly id: string;
  readonly startedAt: string;
  readonly finished: boolean;
}

/** "Search now" plus the live feed of the current (or last) search. */
export function DiscoveryLive({
  lastRun,
  enabled,
  copy,
  errors,
}: {
  readonly lastRun: Run | null;
  readonly enabled: boolean;
  readonly copy: Copy;
  readonly errors: Readonly<Record<string, string>>;
}) {
  const [run, setRun] = useState<Run | null>(lastRun);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const running = run !== null && !run.finished;

  return (
    <div className="flex flex-col gap-3">
      {enabled ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            disabled={pending || running}
            onClick={() =>
              start(async () => {
                setError(null);
                const result = await runDiscovery();
                if (result.ok) {
                  setRun({
                    id: result.data.runId,
                    startedAt: new Date().toISOString(),
                    finished: false,
                  });
                } else {
                  setError(errors[result.code] ?? errors.UNKNOWN ?? result.code);
                }
              })
            }
          >
            {copy.run}
          </Button>
          {error ? <Alert tone="error">{error}</Alert> : null}
        </div>
      ) : null}
      {run === null ? null : run.finished ? (
        <details className="group">
          <summary className="cursor-pointer text-sm font-medium text-brand-text">
            {copy.live.lastRun}
          </summary>
          <div className="mt-3">
            <LiveSearch
              key={run.id}
              runId={run.id}
              startedAt={run.startedAt}
              finished
              copy={copy}
            />
          </div>
        </details>
      ) : (
        <LiveSearch
          key={run.id}
          runId={run.id}
          startedAt={run.startedAt}
          finished={false}
          copy={copy}
        />
      )}
    </div>
  );
}
