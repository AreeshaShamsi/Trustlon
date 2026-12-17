export const locales = ['en','hi','bn','te','mr','ta','ur','gu','kn','or','ml','pa','as','mai','sa','ks','kok','ne','sd','doi','mni','brx'] as const;
export type Locale = typeof locales[number];
export const defaultLocale: Locale = 'en';
export const rtlLocales: Locale[] = ['ur','ks','sd'];
export const localeNames: Record<Locale, string> = {
  en:'English', hi:'हिन्दी', bn:'বাংলা', te:'తెలుగు', mr:'मराठी', ta:'தமிழ்', ur:'اردو', gu:'ગુજરાતી', kn:'ಕನ್ನಡ', or:'ଓଡ଼ିଆ', ml:'മലയാളം', pa:'ਪੰਜਾਬੀ', as:'অসমীয়া', mai:'मैथिली', sa:'संस्कृतम्', ks:'کٲشُر', kok:'कोंकणी', ne:'नेपाली', sd:'سنڌي', doi:'डोगरी', mni:'ꯃꯤꯇꯩꯂꯣꯟ', brx:'बड़ो'
};
export function isLocale(value: string): value is Locale { return (locales as readonly string[]).includes(value); }
