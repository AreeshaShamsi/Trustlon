import { isValidEmail, isValidIndianMobile, isValidPincode } from './common.validators.js';
import { isValidGstinShape } from './gstin.validators.js';
import { isValidPan } from './pan.validators.js';
export const validatePartnerIdentity = (input: { email?: string; mobile?: string; pincode?: string; gstin?: string; pan?: string }) => ({ email: !input.email || isValidEmail(input.email), mobile: !input.mobile || isValidIndianMobile(input.mobile), pincode: !input.pincode || isValidPincode(input.pincode), gstin: !input.gstin || isValidGstinShape(input.gstin), pan: !input.pan || isValidPan(input.pan) });
