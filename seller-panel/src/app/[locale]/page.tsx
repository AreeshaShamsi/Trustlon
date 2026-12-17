'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@trustlon/design-system/components';
import { Logo } from '@/components/Logo';
import { Field } from '@/components/Field';
import { LanguageSelector } from '@/components/auth/LanguageSelector';
import { registerMockSeller } from '@/lib/mock-registration';

type Form = { fullName: string; mobile: string; password: string };
const initial: Form = { fullName: '', mobile: '', password: '' };

function ErrorText({ children }: { children: React.ReactNode }) { return <p className="text-xs text-error" role="alert">{children}</p>; }

export default function Home() {
  const t = useTranslations('Registration');
  const locale = useLocale();
  const router = useRouter();
  const [screen, setScreen] = useState<1 | 2>(1);
  const [form, setForm] = useState<Form>(initial);
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [created, setCreated] = useState(false);
  const update = <K extends keyof Form>(key: K, value: Form[K]) => setForm((current) => ({ ...current, [key]: value }));

  const validateAccount = () => {
    if (!form.fullName.trim()) return t('nameRequired');
    if (!/^[6-9]\d{9}$/.test(form.mobile)) return t('mobileInvalid');
    if (form.password.length < 8 || !/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password)) return t('passwordInvalid');
    return '';
  };

  const continueToVerification = () => {
    const issue = validateAccount();
    if (issue) { setError(issue); return; }
    setError(''); setNotice(''); setScreen(2);
  };

  const completeRegistration = async () => {
    if (!/^\d{6}$/.test(otp)) { setError(t('otpInvalid')); return; }
    setBusy(true); setError('');
    try {
      const account = await registerMockSeller({ fullName: form.fullName.trim(), mobile: form.mobile, password: form.password });
      localStorage.setItem('trustlon_session', JSON.stringify({ mock: true, fullName: account.fullName, mobile: account.mobile }));
      setCreated(true);
      window.setTimeout(() => router.replace(`/${locale}/dashboard/brands/onboarding`), 900);
    } catch {
      setError(t('createFailed'));
    } finally { setBusy(false); }
  };

  const header = <header className="relative flex min-h-16 items-center justify-center px-4 pt-5 sm:pt-7"><Logo /><div className="absolute right-4 top-4 sm:right-6 sm:top-6"><LanguageSelector /></div></header>;

  if (created) return <main className="grid min-h-screen place-items-center bg-bg px-4"><div className="fixed right-4 top-4 sm:right-6 sm:top-6"><LanguageSelector /></div><section className="w-full max-w-[440px] rounded-card border border-border bg-surface p-8 text-center shadow-card"><div className="mx-auto grid size-14 place-items-center rounded-full bg-success-soft text-2xl text-success" aria-hidden>✓</div><h1 className="mt-5 font-heading text-2xl font-semibold text-panel-deep">{t('accountCreated')}</h1><p className="mt-3 text-sm text-muted">{t('redirecting')}</p></section></main>;

  return <main className="flex min-h-screen flex-col bg-white">
    {header}
    <div className="flex flex-1 items-start justify-center px-4 py-8 sm:py-10">
      <section className="w-full max-w-[440px] rounded-md border border-border bg-white p-6 shadow-sm sm:p-7">
        <h1 className="font-heading text-2xl font-semibold text-panel-deep">{screen === 1 ? t('title') : t('verifyTitle')}</h1>
        {screen === 1 ? <>
          <p className="mt-2 text-sm text-muted">{t('description')}</p>
          <div className="mt-6 grid gap-5">
            <Field label={t('name')} required value={form.fullName} onChange={(event) => update('fullName', event.target.value)} placeholder={t('namePlaceholder')} />
            <div className="grid gap-2"><label htmlFor="mobile" className="text-sm font-semibold text-text">{t('mobile')}<span className="text-error"> *</span></label><div className="flex h-12 overflow-hidden rounded-input border border-border bg-surface focus-within:border-focus focus-within:ring-4 focus-within:ring-focus/20"><select aria-label={t('countryCode')} defaultValue="+91" className="w-20 border-r border-border bg-surface px-2 text-sm text-text focus:outline-none"><option>+91</option></select><input id="mobile" value={form.mobile} onChange={(event) => update('mobile', event.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" placeholder={t('mobilePlaceholder')} className="min-w-0 flex-1 bg-transparent px-3 text-text outline-none placeholder:text-placeholder" /></div></div>
            <Field label={t('password')} required type="password" value={form.password} onChange={(event) => update('password', event.target.value)} placeholder={t('passwordPlaceholder')} helper={t('passwordHint')} />
            <Button type="button" onClick={continueToVerification}>{t('verifyMobile')}</Button>
            {error && <ErrorText>{error}</ErrorText>}
          </div>
        </> : <>
          <p className="mt-2 text-sm leading-6 text-muted">{t('otpDescription')}</p>
          <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-text"><span dir="ltr">+91 {form.mobile}</span><button type="button" onClick={() => { setScreen(1); setError(''); }} className="text-primary hover:underline">{t('change')}</button></div>
          <div className="mt-6 grid gap-2"><label htmlFor="otp" className="text-sm font-semibold text-text">{t('enterOtp')}</label><input id="otp" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" maxLength={6} autoFocus placeholder={t('otpPlaceholder')} className="h-12 rounded-input border border-border bg-surface px-3.5 text-center tracking-[0.35em] text-text outline-none transition focus:border-focus focus:ring-4 focus:ring-focus/20" />{error && <ErrorText>{error}</ErrorText>}</div>
          <Button type="button" disabled={busy} loading={busy} onClick={completeRegistration} className="mt-6">{busy ? t('creating') : t('createTrustlonAccount')}</Button>
          <button type="button" onClick={() => setNotice(t('dummyOtpMessage'))} className="mt-5 block w-full text-center text-sm font-semibold text-primary hover:underline">{t('resendOtp')}</button>
          <div className="my-5 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-border" /><span>{t('or')}</span><span className="h-px flex-1 bg-border" /></div>
          <button type="button" onClick={() => setNotice(t('whatsappUnavailable'))} className="block w-full text-sm font-semibold text-primary hover:underline">{t('whatsappOtp')}</button>
          {notice && <p className="mt-4 rounded-lg border border-primary/20 bg-primary-soft p-3 text-center text-xs text-primary" role="status">{notice}</p>}
        </>}
        {screen === 1 && <p className="mt-7 border-t border-border pt-5 text-center text-sm text-muted">{t('alreadyAccount')} <button type="button" onClick={() => router.push(`/${locale}/dashboard`)} className="font-semibold text-primary hover:underline">{t('signIn')}</button></p>}
      </section>
    </div>
    <footer className="flex flex-wrap justify-center gap-5 px-4 py-7 text-xs text-muted"><a href="#conditions" className="hover:text-primary">{t('conditions')}</a><a href="#privacy" className="hover:text-primary">{t('privacy')}</a><a href="#help" className="hover:text-primary">{t('help')}</a></footer>
  </main>;
}
