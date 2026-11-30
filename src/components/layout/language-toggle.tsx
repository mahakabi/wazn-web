import { setLocale } from '@/lib/i18n/actions';
import { type Locale } from '@/lib/i18n/locale';

interface LanguageToggleProps {
  readonly locale: Locale;
  readonly label: string;
  readonly className?: string;
}

/** Switches EN ⇄ AR; a plain form so it works without JavaScript. */
export function LanguageToggle({ locale, label, className = '' }: LanguageToggleProps) {
  return (
    <form action={setLocale}>
      <input type="hidden" name="locale" value={locale === 'ar' ? 'en' : 'ar'} />
      <button
        type="submit"
        className={`rounded-sm px-2.5 py-1.5 text-sm font-medium transition hover:opacity-80 ${className}`}
        lang={locale === 'ar' ? 'en' : 'ar'}
      >
        {label}
      </button>
    </form>
  );
}
