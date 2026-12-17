'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ChevronDown, Globe2, Search } from 'lucide-react';
import { Button } from '@trustlon/design-system/components';
import { localeNames, locales, type Locale } from '@/i18n/locales';

export function LanguageSelector() {
  const locale = useLocale() as Locale;
  const t = useTranslations('Common');
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const languages = useMemo(() => locales.filter((code) => localeNames[code].toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [query]);

  function changeLanguage(next: Locale) {
    const pathname = window.location.pathname;
    const suffix = pathname.replace(new RegExp(`^/${locale}(?=/|$)`), '') || '';
    document.cookie = `NEXT_LOCALE=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    window.location.assign(`/${next}${suffix}${window.location.search}${window.location.hash}`);
  }

  return <div className="relative z-20">
    <Button type="button" variant="outline" aria-expanded={open} aria-label={t('language')} onClick={() => setOpen((value) => !value)} className="h-9 w-auto gap-2 rounded-lg border-slate-200 bg-white px-3 text-xs font-medium text-navy shadow-sm hover:bg-slate-50">
      <Globe2 aria-hidden className="size-4" />
      <span>{localeNames[locale]}</span>
      <ChevronDown aria-hidden className={`size-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
    </Button>
    {open && <div className="absolute right-0 top-11 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
      <label className="flex h-9 items-center gap-2 rounded-md border border-slate-200 px-2.5 text-slate-500">
        <Search aria-hidden className="size-4 shrink-0" />
        <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('searchLanguages')} aria-label={t('searchLanguages')} className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" />
      </label>
      <ul className="mt-1 max-h-64 overflow-y-auto" role="listbox" aria-label={t('language')}>
        {languages.map((code) => <li key={code}>
          <button type="button" role="option" aria-selected={code === locale} dir={code === 'ur' || code === 'ks' || code === 'sd' ? 'rtl' : 'ltr'} onClick={() => changeLanguage(code)} className={`w-full rounded-md px-3 py-2 text-start text-sm hover:bg-slate-50 focus:bg-slate-50 focus:outline-none ${code === locale ? 'font-semibold text-navy' : 'text-slate-700'}`}>
            {localeNames[code]}{code === locale && <span className="ms-2 text-xs text-amber-700">✓</span>}
          </button>
        </li>)}
        {languages.length === 0 && <li className="px-3 py-3 text-sm text-slate-500">{t('noLanguagesFound')}</li>}
      </ul>
    </div>}
  </div>;
}
