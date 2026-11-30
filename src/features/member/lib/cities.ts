/** Where the explore map opens. Coordinates are city centres; radius covers the metro area. */
export interface City {
  readonly id: string;
  readonly en: string;
  readonly ar: string;
  readonly lat: number;
  readonly lng: number;
  readonly radiusKm: number;
}

export const CITIES: readonly City[] = [
  { id: 'riyadh', en: 'Riyadh', ar: 'الرياض', lat: 24.7136, lng: 46.6753, radiusKm: 40 },
  { id: 'jeddah', en: 'Jeddah', ar: 'جدة', lat: 21.5433, lng: 39.1728, radiusKm: 35 },
  {
    id: 'eastern',
    en: 'Dammam & Khobar',
    ar: 'الدمام والخبر',
    lat: 26.33,
    lng: 50.13,
    radiusKm: 35,
  },
  { id: 'makkah', en: 'Makkah', ar: 'مكة', lat: 21.3891, lng: 39.8579, radiusKm: 25 },
  { id: 'madinah', en: 'Madinah', ar: 'المدينة', lat: 24.5247, lng: 39.5692, radiusKm: 25 },
];

export const DEFAULT_CITY = CITIES[0] as City;

export function cityById(id: string | undefined): City {
  return CITIES.find((city) => city.id === id) ?? DEFAULT_CITY;
}
