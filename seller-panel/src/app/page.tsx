'use client';
/* eslint-disable @typescript-eslint/no-unused-vars */

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { Chip } from '@/components/Chip';
import { Field } from '@/components/Field';
import { Stepper } from '@/components/Stepper';
import { Logo } from '@/components/Logo';
import { sendOtp, submitSellerOnboarding, verifyOtp } from '@/lib/api';
import {
  extractPanFromGstin,
  getGstState,
  getPanCategory,
  mobilePattern,
  pinPattern,
  validateGstin,
} from '@/lib/india';

type BrandStatus = 'Brand owner' | 'Licensed seller';
type FormState = {
  fullName: string;
  legalName: string;
  pan: string;
  entityChoice: string;
  gstin: string;
  address: string;
  city: string;
  state: string;
  pin: string;
  brandStatus: BrandStatus;
  brandOwnerName: string;
  mobile: string;
  email: string;
  mobileOtp: string;
  emailOtp: string;
  password: string;
  confirmPassword: string;
  termsAccepted: boolean;
};
const initialState: FormState = {
  fullName: '',
  legalName: '',
  pan: '',
  entityChoice: 'Private Limited',
  gstin: '',
  address: '',
  city: '',
  state: '',
  pin: '',
  brandStatus: 'Brand owner',
  brandOwnerName: '',
  mobile: '',
  email: '',
  mobileOtp: '',
  emailOtp: '',
  password: '',
  confirmPassword: '',
  termsAccepted: false,
};
const stepTitles = ['Business details', 'Verify contact', 'Create password'];

function ErrorText({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex items-start gap-1.5 text-xs text-error" role="alert">
      <span aria-hidden="true">!</span>
      {children}
    </span>
  );
}
function SuccessBanner({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex items-start gap-2 rounded-xl border border-success bg-success-soft p-3 text-sm text-success"
      role="status"
    >
      <span aria-hidden="true">✓</span>
      <span>{children}</span>
    </div>
  );
}
function SelectField({
  label,
  value,
  onChange,
  options,
  disabled = false,
  error,
  helper,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  disabled?: boolean;
  error?: string;
  helper?: string;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-semibold text-text">
        {label}
        <span className="text-error"> *</span>
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className="h-12 rounded-xl border border-border bg-surface px-3.5 text-text shadow-sm transition focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/20 disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-text"
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      {helper && !error && <span className="text-xs text-muted">{helper}</span>}
      {error && <ErrorText>{error}</ErrorText>}
    </label>
  );
}
function RadioCard({
  selected,
  title,
  text,
  onClick,
}: {
  selected: boolean;
  title: string;
  text: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-24 rounded-xl border p-4 text-left transition focus:outline-none focus:ring-4 focus:ring-focus/20 ${selected ? 'border-primary bg-primary-soft' : 'border-border bg-surface hover:border-primary'}`}
    >
      <span
        className={`mb-3 grid size-5 place-items-center rounded-full border ${selected ? 'border-primary bg-primary' : 'border-border-strong'}`}
      >
        {selected && <span className="size-2 rounded-full bg-on-primary" />}
      </span>
      <strong className="block text-sm text-text">{title}</strong>
      <span className="mt-1 block text-xs text-muted">{text}</span>
    </button>
  );
}
function OtpBlock({
  channel,
  value,
  onChange,
  sent,
  verified,
  sending,
  onSend,
  onVerify,
}: {
  channel: 'mobile' | 'email';
  value: string;
  onChange: (value: string) => void;
  sent: boolean;
  verified: boolean;
  sending: boolean;
  onSend: () => void;
  onVerify: () => void;
}) {
  const label = channel === 'mobile' ? 'mobile number' : 'email';
  return (
    <div className="grid gap-3 rounded-2xl border border-border bg-bg p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-text">Verify your {label}</span>
        <Chip state={verified ? 'Verified' : sent ? 'Checking' : 'Not started'} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onSend}
          disabled={sending}
          className="min-h-11 rounded-xl border border-border-strong bg-surface px-4 text-sm font-semibold text-primary transition hover:border-primary disabled:cursor-not-allowed"
        >
          {sending ? 'Sending…' : sent ? 'Send again' : 'Send OTP'}
        </button>
        {sent && (
          <>
            <input
              aria-label={`${label} OTP`}
              inputMode="numeric"
              maxLength={6}
              value={value}
              onChange={(event) => onChange(event.target.value.replace(/[^0-9]/g, ''))}
              placeholder="6-digit code"
              className="h-11 min-w-36 flex-1 rounded-xl border border-border bg-surface px-3 text-text placeholder:text-placeholder focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/20"
            />
            <button
              type="button"
              onClick={onVerify}
              disabled={verified || value.length !== 6}
              className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary transition hover:bg-primary-hover disabled:cursor-not-allowed"
            >
              Verify
            </button>
          </>
        )}
      </div>
      {sent && !verified && (
        <span className="text-xs text-muted">Demo mode: any 6-digit code works.</span>
      )}
    </div>
  );
}

export default function Home() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(initialState);
  const [attempted, setAttempted] = useState([false, false, false]);
  const [mobileVerified, setMobileVerified] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [mobileSent, setMobileSent] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [sending, setSending] = useState<'mobile' | 'email' | null>(null);
  const [created, setCreated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailVerificationToken, setEmailVerificationToken] = useState('');
  const [mobileVerificationToken, setMobileVerificationToken] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));
  const pan = form.pan.toUpperCase();
  const gstin = form.gstin.toUpperCase();
  const gstError = gstin.length === 15 ? validateGstin(gstin, pan) : '';
  const category = getPanCategory(pan);
  const gstState = extractPanFromGstin(gstin) ? getGstState(gstin) : '';
  const businessErrors = useMemo(
    () => ({
      fullName: form.fullName.trim().length < 2 ? 'Enter the account owner name.' : '',
      legalName:
        form.legalName.trim().length < 3
          ? 'Enter the legal entity name with at least 3 characters.'
          : '',
      gstin: gstin.length !== 15 ? 'Enter your 15-character GSTIN.' : gstError,
      address: !form.address.trim() ? 'Enter the registered address.' : '',
      city: !form.city.trim() ? 'Enter the registered city.' : '',
      state: !gstState ? 'Enter a valid GSTIN to fill the state.' : '',
      pin: !pinPattern.test(form.pin) ? 'Enter a valid 6-digit PIN beginning with 1–9.' : '',
      entityChoice:
        category === 'Company' && !['Private Limited', 'Public Limited'].includes(form.entityChoice)
          ? 'Choose Private Limited or Public Limited.'
          : category === 'Firm' && !['LLP', 'Partnership firm'].includes(form.entityChoice)
            ? 'Choose LLP or Partnership firm.'
            : '',
      owner:
        form.brandStatus === 'Licensed seller' && !form.brandOwnerName.trim()
          ? 'Enter the brand owner name.'
          : '',
    }),
    [form, pan, gstin, gstError, category, gstState],
  );
  const contactErrors = {
    mobile: !mobilePattern.test(form.mobile)
      ? 'Enter a valid 10-digit mobile number beginning with 6–9.'
      : '',
    email: !/^\S+@\S+\.\S+$/.test(form.email) ? 'Enter a valid email address.' : '',
    mobileOtp: !mobileVerified ? 'Send and verify the mobile OTP.' : '',
    emailOtp: !emailVerified ? 'Send and verify the email OTP.' : '',
  };
  const passwordErrors = {
    password:
      form.password.length < 8 || !/[0-9]/.test(form.password) || !/[A-Z]/.test(form.password)
        ? 'Use 8 or more characters with one number and one capital letter.'
        : '',
    confirmPassword:
      form.password !== form.confirmPassword ? 'Confirm password must match the password.' : '',
    termsAccepted: !form.termsAccepted ? 'Accept the Terms of Service and Privacy Policy.' : '',
  };
  const businessValid = Object.values(businessErrors).every((error) => !error);
  const contactValid = Object.values(contactErrors).every((error) => !error);
  const passwordValid = Object.values(passwordErrors).every((error) => !error);
  const markAttempted = () =>
    setAttempted((current) => current.map((value, index) => (index === step ? true : value)));
  const continueStep = async () => {
    markAttempted();
    const valid = step === 0 ? businessValid : step === 1 ? contactValid : passwordValid;
    if (!valid) return;
    if (step < 2) setStep(step + 1);
    else await createAccount();
  };
  const send = async (channel: 'mobile' | 'email') => {
    setSending(channel);
    try {
      await sendOtp(
        channel === 'mobile' ? 'SMS' : 'EMAIL',
        channel === 'mobile' ? form.mobile : form.email,
      );
      if (channel === 'mobile') setMobileSent(true);
      else setEmailSent(true);
      setSubmitError('');
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Could not send the verification code.',
      );
    } finally {
      setSending(null);
    }
  };
  const verify = async (channel: 'mobile' | 'email') => {
    const value = channel === 'mobile' ? form.mobile : form.email;
    const code = channel === 'mobile' ? form.mobileOtp : form.emailOtp;
    try {
      const result = await verifyOtp(channel === 'mobile' ? 'SMS' : 'EMAIL', value, code);
      if (channel === 'mobile') {
        setMobileVerified(true);
        setMobileVerificationToken(result.verificationToken);
      } else {
        setEmailVerified(true);
        setEmailVerificationToken(result.verificationToken);
      }
      setSubmitError('');
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'The verification code is invalid or expired.',
      );
    }
  };
  const createAccount = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const result = await submitSellerOnboarding({
        fullName: form.fullName.trim(),
        legalName: form.legalName.trim(),
        entityType:
          entityChoice === 'Private Limited'
            ? 'PRIVATE_LIMITED'
            : entityChoice === 'Public Limited'
              ? 'PUBLIC_LIMITED'
              : entityChoice === 'LLP'
                ? 'LLP'
                : entityChoice === 'Partnership firm'
                  ? 'PARTNERSHIP_FIRM'
                  : undefined,
        gstin,
        address: form.address.trim(),
        city: form.city.trim(),
        state: gstState,
        pincode: form.pin,
        brandStatus: form.brandStatus === 'Brand owner' ? 'BRAND_OWNER' : 'LICENSED_SELLER',
        brandOwnerName: form.brandOwnerName.trim() || undefined,
        email: form.email.trim(),
        mobile: form.mobile,
        password: form.password,
        emailVerificationToken,
        mobileVerificationToken,
        termsAccepted: true,
      });
      localStorage.setItem(
        'trustlon_session',
        JSON.stringify({
          legalName: form.legalName,
          fullName: result.user.fullName,
          pan,
          gstin,
          state: gstState,
          brandStatus: form.brandStatus,
        }),
      );
      setCreated(true);
      setTimeout(() => router.replace('/dashboard'), 2000);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Could not create the seller account.',
      );
    } finally {
      setSubmitting(false);
    }
  };
  const inputError = attempted[step];
  const entityChoice =
    category === 'Firm' && !['LLP', 'Partnership firm'].includes(form.entityChoice)
      ? 'LLP'
      : category === 'Company' && !['Private Limited', 'Public Limited'].includes(form.entityChoice)
        ? 'Private Limited'
        : form.entityChoice;
  if (created)
    return (
      <main className="grid min-h-screen place-items-center bg-bg px-4">
        <section className="w-full max-w-lg rounded-card border border-border bg-surface p-8 text-center shadow-card sm:p-12">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-success-soft text-3xl text-success">
            ✓
          </div>
          <h1 className="mt-6 font-heading text-3xl font-semibold tracking-tight text-panel-deep">
            Account created
          </h1>
          <p className="mt-3 text-muted">
            Your Trustlon account is ready. We’re taking you to your dashboard.
          </p>
          <button
            type="button"
            onClick={() => router.replace('/dashboard')}
            className="mt-8 min-h-12 w-full rounded-xl bg-primary px-5 font-semibold text-on-primary transition hover:bg-primary-hover"
          >
            Go to dashboard
          </button>
        </section>
      </main>
    );
  return (
    <main className="min-h-screen bg-bg lg:flex">
      <aside className="bg-panel px-5 py-5 text-on-panel lg:sticky lg:top-0 lg:flex lg:min-h-screen lg:w-[400px] lg:flex-none lg:flex-col lg:px-10 lg:py-10">
        <Logo inverse />
        <div className="mx-auto mt-10 max-w-xl lg:mx-0 lg:mt-20">
          <h1 className="font-heading text-3xl font-semibold leading-tight tracking-tight">
            Verified brands sell more.
          </h1>
          <p className="mt-4 max-w-sm text-on-panel-muted">
            A secure, precise way to bring your brand to more Indian customers.
          </p>
        </div>
        <div className="mt-8 hidden gap-3 border-y border-on-panel/20 py-6 text-sm lg:grid">
          <span>✓ Bank-grade account security</span>
          <span>✓ Clear verification at every step</span>
          <span>✓ Support when your brand needs it</span>
        </div>
        <div className="mt-10 hidden lg:block">
          <Stepper step={step} />
        </div>
      </aside>
      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between px-4 py-4 sm:px-8 lg:px-12">
          <div className="lg:hidden">
            <Logo />
          </div>
          <span className="text-sm font-semibold text-muted">Step {step + 1} of 3</span>
          <button
            type="button"
            onClick={() => router.push('/dashboard')}
            className="min-h-11 text-sm font-semibold text-primary hover:underline"
          >
            Already signed up?
          </button>
        </header>
        <div className="mx-4 h-1.5 overflow-hidden rounded-pill bg-border sm:mx-8 lg:mx-12">
          <span
            className="block h-full rounded-pill bg-accent transition-all"
            style={{ width: `${((step + 1) / 3) * 100}%` }}
          />
        </div>
        <div className="flex flex-1 items-start justify-center px-4 py-8 sm:px-8 sm:py-12">
          <section className="w-full max-w-[640px] rounded-card border border-border bg-surface p-6 shadow-card sm:p-10">
            <div className="mb-8">
              <p className="text-sm text-muted">Step {step + 1} of 3</p>
              <h2 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-panel-deep">
                {stepTitles[step]}
              </h2>
              <p className="mt-2 max-w-prose text-muted">
                {step === 0
                  ? 'Add the details we use to verify your business identity.'
                  : step === 1
                    ? 'Secure both contact channels before you create the account.'
                    : 'Set a password that keeps your seller account protected.'}
              </p>
            </div>
            {step === 0 && (
              <div className="grid gap-5">
                <Field
                  label="Account owner name"
                  required
                  value={form.fullName}
                  onChange={(event) => update('fullName', event.target.value)}
                  placeholder="Enter the account owner name"
                  error={inputError ? businessErrors.fullName : undefined}
                />
                <Field
                  label="Legal entity name"
                  required
                  value={form.legalName}
                  onChange={(event) => update('legalName', event.target.value)}
                  placeholder="Enter the registered legal name"
                  error={inputError ? businessErrors.legalName : undefined}
                />
                {category === 'Company' && (
                  <SelectField
                    label="Company type"
                    value={form.entityChoice}
                    onChange={(value) => update('entityChoice', value)}
                    options={['Private Limited', 'Public Limited']}
                    error={inputError ? businessErrors.entityChoice : undefined}
                  />
                )}
                {category === 'Firm' && (
                  <SelectField
                    label="Firm type"
                    value={form.entityChoice}
                    onChange={(value) => update('entityChoice', value)}
                    options={['LLP', 'Partnership firm']}
                    error={inputError ? businessErrors.entityChoice : undefined}
                  />
                )}
                <div className="grid gap-2">
                  <div className="flex items-end justify-between gap-3">
                    <label className="grid flex-1 gap-2" htmlFor="gstin">
                      <span className="text-sm font-semibold text-text">
                        GSTIN<span className="text-error"> *</span>
                      </span>
                      <input
                        id="gstin"
                        value={form.gstin}
                        maxLength={15}
                        onChange={(event) => {
                          const value = event.target.value.toUpperCase();
                          const extractedPan = extractPanFromGstin(value);
                          update('gstin', value);
                          update('pan', extractedPan);
                          update('state', extractedPan ? getGstState(value) : '');
                        }}
                        placeholder="22ABCDE1234F1Z5"
                        className="h-12 rounded-xl border border-border bg-surface px-3.5 uppercase text-text shadow-sm placeholder:text-placeholder focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/20"
                      />
                    </label>
                    {gstin.length === 15 && !gstError && (
                      <Chip state="Verified">Registered in {gstState}</Chip>
                    )}
                  </div>
                  {gstin.length === 15 && gstError && <ErrorText>{gstError}</ErrorText>}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Registered address"
                    value={form.address}
                    onChange={(event) => update('address', event.target.value)}
                    placeholder="Street, area and landmark"
                    error={inputError ? businessErrors.address : undefined}
                  />
                  <Field
                    label="City"
                    value={form.city}
                    onChange={(event) => update('city', event.target.value)}
                    placeholder="City"
                    error={inputError ? businessErrors.city : undefined}
                  />
                  <SelectField
                    label="State"
                    value={form.state || 'Auto-filled after GSTIN'}
                    onChange={() => undefined}
                    options={[form.state || 'Auto-filled after GSTIN']}
                    disabled
                    helper="Auto-filled from the GSTIN."
                    error={inputError ? businessErrors.state : undefined}
                  />
                  <Field
                    label="PIN"
                    value={form.pin}
                    onChange={(event) => update('pin', event.target.value.replace(/[^0-9]/g, ''))}
                    maxLength={6}
                    inputMode="numeric"
                    placeholder="560001"
                    error={inputError ? businessErrors.pin : undefined}
                  />
                </div>
                <div className="grid gap-3">
                  <span className="text-sm font-semibold text-text">
                    Brand status<span className="text-error"> *</span>
                  </span>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <RadioCard
                      selected={form.brandStatus === 'Brand owner'}
                      title="Brand owner"
                      text="You own the brand and its products."
                      onClick={() => update('brandStatus', 'Brand owner')}
                    />
                    <RadioCard
                      selected={form.brandStatus === 'Licensed seller'}
                      title="Licensed seller"
                      text="You sell with the brand owner’s permission."
                      onClick={() => update('brandStatus', 'Licensed seller')}
                    />
                  </div>
                </div>
                {form.brandStatus === 'Licensed seller' && (
                  <Field
                    label="Brand owner’s name"
                    value={form.brandOwnerName}
                    onChange={(event) => update('brandOwnerName', event.target.value)}
                    placeholder="Enter the brand owner name"
                    helper="You will upload the authorization letter later in KYC."
                    error={inputError ? businessErrors.owner : undefined}
                  />
                )}
              </div>
            )}
            {step === 1 && (
              <div className="grid gap-5">
                <Field
                  label="Mobile number"
                  value={form.mobile}
                  onChange={(event) => {
                    update('mobile', event.target.value.replace(/[^0-9]/g, '').slice(0, 10));
                    setMobileVerified(false);
                    setMobileSent(false);
                  }}
                  placeholder="9876543210"
                  helper="India +91 is applied automatically."
                  error={inputError ? contactErrors.mobile : undefined}
                />
                <OtpBlock
                  channel="mobile"
                  value={form.mobileOtp}
                  onChange={(value) => update('mobileOtp', value)}
                  sent={mobileSent}
                  verified={mobileVerified}
                  sending={sending === 'mobile'}
                  onSend={() => send('mobile')}
                  onVerify={() => verify('mobile')}
                />
                <Field
                  label="Official email"
                  value={form.email}
                  onChange={(event) => {
                    update('email', event.target.value);
                    setEmailVerified(false);
                    setEmailSent(false);
                  }}
                  type="email"
                  placeholder="you@yourbrand.com"
                  error={inputError ? contactErrors.email : undefined}
                />
                <OtpBlock
                  channel="email"
                  value={form.emailOtp}
                  onChange={(value) => update('emailOtp', value)}
                  sent={emailSent}
                  verified={emailVerified}
                  sending={sending === 'email'}
                  onSend={() => send('email')}
                  onVerify={() => verify('email')}
                />
                {mobileVerified && emailVerified && (
                  <SuccessBanner>Brand approved. Mobile and email are verified.</SuccessBanner>
                )}
                {inputError && !mobileVerified && <ErrorText>{contactErrors.mobileOtp}</ErrorText>}
                {inputError && !emailVerified && <ErrorText>{contactErrors.emailOtp}</ErrorText>}
              </div>
            )}
            {step === 2 && (
              <div className="grid gap-5">
                <Field
                  id="password"
                  label="Password"
                  placeholder="Create a strong password"
                  helper="Use 8 or more characters, one number and one capital letter."
                  error={inputError ? passwordErrors.password : undefined}
                >
                  <div className="relative">
                    <input
                      id="password"
                      value={form.password}
                      onChange={(event) => update('password', event.target.value)}
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Create a strong password"
                      className="h-12 w-full rounded-input border border-border bg-surface px-3.5 pr-11 text-text shadow-sm transition placeholder:text-placeholder focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/20"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-muted transition hover:bg-primary-soft hover:text-primary focus:outline-none focus:ring-2 focus:ring-focus/40"
                    >
                      {showPassword ? (
                        <EyeOff size={18} aria-hidden="true" />
                      ) : (
                        <Eye size={18} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </Field>
                <Field
                  id="confirm-password"
                  label="Confirm password"
                  placeholder="Enter the password again"
                  error={inputError ? passwordErrors.confirmPassword : undefined}
                >
                  <div className="relative">
                    <input
                      id="confirm-password"
                      value={form.confirmPassword}
                      onChange={(event) => update('confirmPassword', event.target.value)}
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Enter the password again"
                      className="h-12 w-full rounded-input border border-border bg-surface px-3.5 pr-11 text-text shadow-sm transition placeholder:text-placeholder focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/20"
                    />
                    <button
                      type="button"
                      aria-label={
                        showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                      }
                      aria-pressed={showConfirmPassword}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => setShowConfirmPassword((visible) => !visible)}
                      className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-muted transition hover:bg-primary-soft hover:text-primary focus:outline-none focus:ring-2 focus:ring-focus/40"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} aria-hidden="true" />
                      ) : (
                        <Eye size={18} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </Field>
                <label className="flex items-start gap-3 text-sm text-muted">
                  <input
                    type="checkbox"
                    checked={form.termsAccepted}
                    onChange={(event) => update('termsAccepted', event.target.checked)}
                    className="mt-1 size-4 rounded border-border text-primary accent-primary focus:ring-focus"
                  />
                  <span>
                    I accept the Terms of Service and Privacy Policy.
                    {inputError && passwordErrors.termsAccepted && (
                      <span className="mt-1 block text-xs text-error">
                        {passwordErrors.termsAccepted}
                      </span>
                    )}
                  </span>
                </label>
              </div>
            )}
            {submitError && <ErrorText>{submitError}</ErrorText>}
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => setStep((current) => Math.max(0, current - 1))}
                disabled={step === 0}
                className="min-h-12 rounded-xl border border-border-strong px-5 font-semibold text-muted transition hover:border-primary hover:text-primary disabled:cursor-not-allowed"
              >
                Back
              </button>
              <button
                type="button"
                onClick={continueStep}
                disabled={submitting}
                className="min-h-12 rounded-xl bg-primary px-5 font-semibold text-on-primary transition hover:bg-primary-hover"
              >
                {submitting ? 'Creating account…' : step === 2 ? 'Create account' : 'Continue'}
              </button>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
