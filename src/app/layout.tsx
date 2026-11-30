import '@fontsource-variable/dm-sans';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import './globals.css';
import { type Metadata, type Viewport } from 'next';
import { type ReactNode } from 'react';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { directionOf } from '@/lib/i18n/locale';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return {
    title: { default: t.meta.title, template: '%s · Wazn' },
    description: t.meta.description,
    icons: { icon: '/icon.svg', apple: '/apple-touch-icon.png' },
    openGraph: { title: t.meta.title, description: t.meta.description, siteName: 'Wazn' },
  };
}

export const viewport: Viewport = { themeColor: '#0C1412' };

export default async function RootLayout({ children }: { readonly children: ReactNode }) {
  const { locale } = await getDictionary();
  return (
    // Browser extensions add attributes to <html>; that's not a hydration bug of ours.
    <html lang={locale} dir={directionOf(locale)} suppressHydrationWarning>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
