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
  IsBoolean,
  IsInt,
  Min,
} from 'class-validator';
import { OtpChannel, OtpPurpose, VendorBrandStatus, VendorLegalEntityType } from '@prisma/client';
import { PASSWORD_PATTERN, PASSWORD_RULE_MESSAGE } from '../auth/auth.constants';
import {
  EMAIL_PATTERN,
  normalizeEmail,
  normalizeMobile,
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

export class CreateBrandDto {
  @Transform(trim)
  @IsString()
  @Length(2, 120)
  name!: string;

  @Transform(trim)
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  @Length(2, 80)
  slug!: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(80)
  category?: string;
}

export class SaveBrandOnboardingDto {
  @IsInt()
  @Min(1)
  step!: number;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  @MaxLength(80)
  slug?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(80)
  category?: string;

  @Transform(upper)
  @IsOptional()
  @IsString()
  @Length(10, 10)
  @Matches(/^[A-Z]{5}[0-9]{4}[A-Z]$/)
  pan?: string;

  @Transform(upper)
  @IsOptional()
  @IsString()
  @Length(15, 15)
  gstin?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(500)
  trademarkInformation?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(120)
  accountHolderName?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @Length(9, 20)
  accountNumber?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @Length(9, 20)
  confirmAccountNumber?: string;

  @Transform(upper)
  @IsOptional()
  @IsString()
  @Matches(/^[A-Z]{4}0[A-Z0-9]{6}$/)
  ifsc?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(120)
  bankName?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(120)
  branchName?: string;

  @IsOptional()
  @IsBoolean()
  declarationAccepted?: boolean;
}
