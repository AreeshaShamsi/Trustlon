export const PAN_PATTERN = /^[A-Z]{5}\d{4}[A-Z]$/;
export const isValidPan = (value: string) => PAN_PATTERN.test(value.trim().toUpperCase());
