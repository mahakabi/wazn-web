'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';

export interface MapPin {
  readonly id: string;
  readonly gymId: string;
  readonly lat: number;
  readonly lng: number;
  readonly label: string;
  readonly title: string;
  readonly bookable: boolean;
  readonly offer: boolean;
}

function pinIcon(pin: MapPin): L.DivIcon {
  const tone = pin.bookable ? 'bg-[#3DF2B0] text-[#0C1412]' : 'bg-white text-[#0C1412]';
  const ring = pin.offer ? 'ring-2 ring-[#0C1412]' : 'ring-1 ring-black/10';
  return L.divIcon({
    className: '',
    html: `<span class="inline-flex -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full px-2.5 py-1 text-[13px] font-bold shadow-md ${tone} ${ring}">${pin.label}</span>`,
    iconSize: [0, 0],
  });
}

/** OpenStreetMap with price pins; a pin opens the gym page on that branch. */
export function BranchesMap({
  center,
  zoom,
  pins,
}: {
  readonly center: readonly [number, number];
  readonly zoom: number;
  readonly pins: readonly MapPin[];
}) {
  const router = useRouter();
  const icons = useMemo(() => new Map(pins.map((pin) => [pin.id, pinIcon(pin)])), [pins]);
  // Frame all gyms when there are a few; otherwise centre on the city or the visitor.
  const bounds = useMemo(
    () =>
      pins.length > 1
        ? L.latLngBounds(pins.map((pin) => [pin.lat, pin.lng] as [number, number]))
        : null,
    [pins],
  );
  return (
    <div dir="ltr" className="h-full w-full">
      <MapContainer
        key={`${center[0]},${center[1]},${pins.length}`}
        {...(bounds
          ? { bounds, boundsOptions: { padding: [48, 48], maxZoom: 14 } }
          : { center: [center[0], center[1]], zoom })}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {pins.map((pin) => (
          <Marker
            key={pin.id}
            position={[pin.lat, pin.lng]}
            icon={icons.get(pin.id) ?? pinIcon(pin)}
            title={pin.title}
            eventHandlers={{ click: () => router.push(`/gyms/${pin.gymId}?branch=${pin.id}`) }}
          />
        ))}
      </MapContainer>
    </div>
  );
}
