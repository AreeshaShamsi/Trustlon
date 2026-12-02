export const EMAIL_PATTERN = /^(?!\.)(?!.*\.\.)[A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]{1,64}(?<!\.)@(?=.{4,253}$)([A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;
export const MOBILE_PATTERN = /^[6-9]\d{9}$/;
export const PINCODE_PATTERN = /^[1-9]\d{5}$/;
export const isValidEmail = (value: string) => EMAIL_PATTERN.test(value.trim());
export const isValidIndianMobile = (value: string) => MOBILE_PATTERN.test(value.replace(/\D/g, ''));
export const isValidPincode = (value: string) => PINCODE_PATTERN.test(value.trim());
