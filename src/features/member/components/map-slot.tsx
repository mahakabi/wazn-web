'use client';

import dynamic from 'next/dynamic';
import { type MapPin } from './branches-map';

/** Leaflet needs `window`, so the map only renders in the browser. */
export const MapSlot = dynamic(
  () => import('./branches-map').then((module) => module.BranchesMap),
  {
    ssr: false,
    loading: () => <div className="h-full w-full animate-pulse bg-raised" />,
  },
);

export type { MapPin };
