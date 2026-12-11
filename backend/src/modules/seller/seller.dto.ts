import { Transform } from 'class-transformer';
import {
  Equals,
  IsEmail,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';
import { OtpChannel, OtpPurpose, VendorBrandStatus, VendorLegalEntityType } from '@prisma/client';
import { PASSWORD_PATTERN, PASSWORD_RULE_MESSAGE } from '../auth/auth.constants';
import {
  EMAIL_PATTERN,
  normalizeEmail,
  normalizeMobile,
  PERSON_NAME,
  PERSON_NAME_MESSAGE,
} from '../../utils/identifier';
import { INDIAN_STATES } from '../users/addresses/dto';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const upper = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toUpperCase() : value;
const optionalTrim = ({ value }: { value: unknown }) => {
  if (typeof value !== 'string') return value;
  const result = value.trim();
  return result || undefined;
};
const toEmail = ({ value }: { value: unknown }) => normalizeEmail(value) ?? value;
const toMobile = ({ value }: { value: unknown }) => normalizeMobile(value) ?? value;

export class SellerAvailabilityDto {
  @Transform(toEmail)
  @IsEmail()
  email!: string;

  @Transform(toMobile)
  @IsString()
  @Matches(/^\+?[1-9]\d{7,14}$/)
  mobile!: string;

  @Transform(upper)
  @IsString()
  @Length(15, 15)
  gstin!: string;
}

export class SellerOtpSendDto {
  @Transform(trim)
  @IsString()
  @MaxLength(254)
  identifier!: string;

  @IsEnum(OtpChannel)
  channel!: OtpChannel;

  @Equals(OtpPurpose.SIGNUP)
  purpose!: OtpPurpose;
}

export class SellerOtpVerifyDto extends SellerOtpSendDto {
  @Matches(/^\d{6}$/, { message: 'Code must be 6 digits' })
  code!: string;
}

export class SellerGstinDto {
  @Transform(upper)
  @IsString()
  @Length(15, 15)
  gstin!: string;
}

export class SellerOnboardingDto {
  @Transform(trim)
  @IsString()
  @Length(2, 100)
  @Matches(PERSON_NAME, { message: PERSON_NAME_MESSAGE })
  fullName!: string;

  @Transform(trim)
  @IsString()
  @Length(3, 200)
  legalName!: string;

  @IsOptional()
  @IsEnum(VendorLegalEntityType)
  entityType?: VendorLegalEntityType;

  @Transform(upper)
  @IsString()
  @Length(15, 15)
  gstin!: string;

  @Transform(trim)
  @IsString()
  @Length(3, 240)
  address!: string;

  @Transform(trim)
  @IsString()
  @Length(2, 80)
  city!: string;

  @Transform(trim)
  @IsIn(INDIAN_STATES)
  state!: string;

  @Transform(trim)
  @Matches(/^[1-9]\d{5}$/)
  pincode!: string;

  @IsEnum(VendorBrandStatus)
  brandStatus!: VendorBrandStatus;

  @Transform(optionalTrim)
  @IsOptional()
  @IsString()
  @MaxLength(120)
  brandOwnerName?: string;

  @Transform(toEmail)
  @Matches(EMAIL_PATTERN)
  email!: string;

  @Transform(toMobile)
  @IsString()
  @Matches(/^\+?[1-9]\d{7,14}$/)
  mobile!: string;

  @Matches(PASSWORD_PATTERN, { message: PASSWORD_RULE_MESSAGE })
  password!: string;

  @IsString()
  emailVerificationToken!: string;

  @IsString()
  mobileVerificationToken!: string;

  @Equals(true, { message: 'You must accept the Terms of Service and Privacy Policy' })
  termsAccepted!: boolean;
}

export class SellerOnboardingValidateDto extends SellerOnboardingDto {}

export class SellerLoginDto {
  @Transform(trim)
  @IsString()
  @MaxLength(254)
  identifier!: string;

  @IsString()
  @MaxLength(72)
  password!: string;
}
