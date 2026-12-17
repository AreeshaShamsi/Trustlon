import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { locales, rtlLocales } from '@/i18n/locales';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import "./globals.css";

export const metadata: Metadata = {
  title: "Trustlon · Seller onboarding",
  description: "Set up your Trustlon seller account.",
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: requestedLocale } = await params;
  if (!hasLocale(routing.locales, requestedLocale)) notFound();
  const locale = requestedLocale;
  setRequestLocale(locale);
  const messages = await getMessages();
  return (
    <html lang={locale} dir={rtlLocales.includes(locale as typeof rtlLocales[number]) ? 'rtl' : 'ltr'} className="h-full">
      <body className="min-h-full"><NextIntlClientProvider locale={locale} messages={messages}>{children}</NextIntlClientProvider></body>
    </html>
  );
}
