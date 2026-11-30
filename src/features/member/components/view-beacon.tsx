'use client';

import { useEffect } from 'react';

/** One page view per visit, sent after the page shows (not on prefetch). */
export function ViewBeacon({ gymId }: { readonly gymId: string }) {
  useEffect(() => {
    const key = `wazn-viewed-${gymId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {
      // Private mode: count it anyway.
    }
    void fetch(`/api/gyms/${encodeURIComponent(gymId)}/view`, { method: 'POST', keepalive: true });
  }, [gymId]);
  return null;
}
