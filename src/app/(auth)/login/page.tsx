import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Logo } from '@/components/ui/logo';
import { LanguageToggle } from '@/components/layout/language-toggle';
import { LoginForm } from '@/features/auth/components/login-form';
import { getDictionary } from '@/lib/i18n/get-dictionary';

export async function generateMetadata() {
  const { t } = await getDictionary();
  return { title: t.auth.title };
}

export default async function LoginPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ from?: string }>;
}) {
  const { t, locale } = await getDictionary();
  const { from } = await searchParams;
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-obsidian p-12 text-on-dark lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="absolute -bottom-40 -start-40 h-[520px] w-[520px] rounded-full bg-mint/15 blur-[110px]"
        />
        <Link href="/" aria-label="Wazn home">
          <Logo tone="dark" className="h-10 w-auto" />
        </Link>
        <div className="relative max-w-md">
          <p className="text-3xl font-bold leading-tight">{t.hero.title}</p>
          <p className="mt-4 text-on-dark-2">{t.hero.appNote}</p>
        </div>
        <p className="relative text-sm text-on-dark-2">{t.footer.tagline}</p>
      </section>
      <section className="flex flex-col px-6 py-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-sm text-ink-2 hover:text-ink">
            ← {t.auth.back}
          </Link>
          <LanguageToggle
            locale={locale}
            label={t.common.language}
            className="text-ink-2 hover:text-ink"
          />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
          <Logo className="mb-8 h-10 w-auto self-start lg:hidden" />
          <h1 className="text-2xl font-bold">{t.auth.title}</h1>
          <p className="mt-2 text-ink-2">{t.auth.subtitle}</p>
          <Card className="mt-8 p-6">
            <LoginForm t={t} from={from ?? ''} />
          </Card>
        </div>
      </section>
    </main>
  );
}
