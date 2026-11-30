/** Default avatar colours: distinct hues that all keep white initials readable. */
const PALETTE = [
  '#0E9F72',
  '#2563EB',
  '#C2410C',
  '#DB2777',
  '#7C3AED',
  '#0E7490',
  '#B91C1C',
  '#4D7C0F',
] as const;

/** The same seed (a gym id, an email) always gets the same colour. */
export function avatarColor(seed: string): string {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return PALETTE[hash % PALETTE.length] ?? PALETTE[0];
}

/** A round avatar: the picture when there is one, else the first letter on a colour. */
export function Avatar({
  name,
  seed,
  src,
  color,
  className,
}: {
  readonly name: string;
  readonly seed: string;
  readonly src?: string | null;
  readonly color?: string | null;
  readonly className?: string;
}) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold text-white ${className ?? ''}`}
      style={{ backgroundColor: color ?? avatarColor(seed) }}
      aria-hidden="true"
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- media is served through /media
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        name.trim().charAt(0).toUpperCase()
      )}
    </span>
  );
}

/** A see-through version of a #RRGGBB colour, e.g. for covers of gyms with no photo. */
export function tint(hex: string, alpha: number): string {
  const a = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');
  return /^#[0-9a-f]{6}$/i.test(hex) ? `${hex}${a}` : hex;
}
