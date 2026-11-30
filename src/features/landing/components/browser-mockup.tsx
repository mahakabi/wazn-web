import { type Locale } from '@/lib/i18n/locale';

const PINS = [
  { top: '20%', left: '22%', price: '2,176' },
  { top: '38%', left: '62%', price: '1,499', selected: true },
  { top: '62%', left: '30%', price: '3,528' },
  { top: '16%', left: '70%', price: '2,344' },
  { top: '70%', left: '72%', price: '1,899' },
] as const;

const ROWS = [
  {
    en: 'Summit Gym',
    ar: 'سميت جيم',
    place: { en: 'Al Sahafa · Mixed', ar: 'الصحافة · مختلط' },
    price: '1,499',
    color: '#6C63FF',
    offer: true,
  },
  {
    en: 'Pulse Fitness',
    ar: 'بلس فتنس',
    place: { en: 'Al Malqa · Women', ar: 'الملقا · نساء' },
    price: '2,344',
    color: '#0E9F6E',
    offer: false,
  },
  {
    en: 'Iron Yard',
    ar: 'آيرن يارد',
    place: { en: 'Al Yasmin · Men', ar: 'الياسمين · رجال' },
    price: '1,899',
    color: '#E4572E',
    offer: false,
  },
] as const;

/** An illustration of the Wazn website (gym list + map) in a browser window, drawn in HTML/CSS. */
export function BrowserMockup({ locale }: { readonly locale: Locale }) {
  const ar = locale === 'ar';
  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden rounded-xl border border-white/10 bg-obsidian-3 shadow-[var(--shadow-float)]"
    >
      {/* Window bar */}
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3" dir="ltr">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
        </div>
        <div className="flex-1 truncate rounded-md bg-white/10 px-3 py-1 text-[11px] text-on-dark-2">
          wazn.sa/gyms
        </div>
      </div>
      {/* Page */}
      <div className="grid grid-cols-[1fr_1.1fr] bg-surface text-ink">
        <div className="flex flex-col gap-2 p-3">
          <div className="flex gap-1.5 text-[10px] font-semibold">
            {(ar
              ? ['الرياض', 'نساء', '3 شهور', 'عروض']
              : ['Riyadh', 'Women', '3 mo', 'Offers']
            ).map((chip, i) => (
              <span
                key={chip}
                className={`rounded-full px-2 py-0.5 ${i === 2 ? 'bg-obsidian text-on-dark' : 'bg-raised text-ink'}`}
              >
                {chip}
              </span>
            ))}
          </div>
          {ROWS.map((row, i) => (
            <div
              key={row.en}
              className={`flex items-center gap-2 rounded-lg border p-2 ${i === 0 ? 'border-mint-600' : 'border-line'}`}
            >
              <div
                className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-xs font-bold text-white"
                style={{ background: row.color }}
              >
                {(ar ? row.ar : row.en).charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-bold">{ar ? row.ar : row.en}</p>
                <p className="truncate text-[9px] text-ink-3">{ar ? row.place.ar : row.place.en}</p>
              </div>
              <div className="text-end">
                <p className="num text-[12px] font-bold">{row.price}</p>
                {row.offer ? (
                  <p className="text-[8px] font-semibold text-brand-text">{ar ? 'عرض' : 'Offer'}</p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
        <div className="relative min-h-[260px] bg-[#e9eeeb]">
          <div
            className="absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                'linear-gradient(90deg, #fff 2px, transparent 2px), linear-gradient(0deg, #fff 2px, transparent 2px), linear-gradient(35deg, transparent 48%, #fff 49%, #fff 51%, transparent 52%)',
              backgroundSize: '40px 40px, 40px 40px, 150px 150px',
            }}
          />
          {PINS.map((pin) => (
            <span
              key={pin.price}
              className={`num absolute rounded-full px-2 py-0.5 text-[10px] font-semibold shadow ${
                'selected' in pin ? 'scale-110 bg-obsidian text-mint' : 'bg-white text-ink'
              }`}
              style={{ top: pin.top, left: pin.left }}
            >
              {pin.price}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
