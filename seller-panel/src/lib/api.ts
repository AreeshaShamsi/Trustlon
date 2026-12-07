export type OtpChannel = 'mobile' | 'email';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function sendOtp(channel: OtpChannel, value: string) {
  await delay(350);
  return { sent: Boolean(channel && value), demoCode: '123456' };
}

export async function verifyOtp(channel: OtpChannel, value: string, code: string) {
  await delay(300);
  return Boolean(channel && value && code.length === 6 && /^[0-9]{6}$/.test(code));
}
