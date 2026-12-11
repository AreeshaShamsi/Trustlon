import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  KycStatus,
  OtpChannel,
  OtpPurpose,
  Prisma,
  User,
  UserRole,
  UserStatus,
  VendorAddressType,
  VendorBrandStatus,
  VendorLegalEntityType,
  VendorStatus,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../../database/prisma.service';
import { normalizeEmail, normalizeMobile, parseIdentifier } from '../../utils/identifier';
import { checkGstin } from '../../utils/gstin';
import { OtpService } from '../auth/services/otp.service';
import { RequestMeta, SessionService } from '../auth/services/session.service';
import { BCRYPT_ROUNDS, MESSAGES } from '../auth/auth.constants';
import { SellerOnboardingDto, SellerOtpSendDto, SellerOtpVerifyDto } from './seller.dto';

const DUMMY_PASSWORD_HASH = bcrypt.hashSync('seller-login-timing-equaliser', BCRYPT_ROUNDS);

const PAN_ENTITY_TYPES: Record<string, VendorLegalEntityType> = {
  C: VendorLegalEntityType.PRIVATE_LIMITED,
  F: VendorLegalEntityType.PARTNERSHIP_FIRM,
  P: VendorLegalEntityType.PROPRIETORSHIP,
  H: VendorLegalEntityType.HUF,
  A: VendorLegalEntityType.AOP,
  B: VendorLegalEntityType.BOI,
  T: VendorLegalEntityType.TRUST,
};

@Injectable()
export class SellerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly otp: OtpService,
    private readonly sessions: SessionService,
  ) {}

  async checkAvailability(input: { email: string; mobile: string; gstin: string }) {
    const email = normalizeEmail(input.email);
    const mobile = normalizeMobile(input.mobile);
    const gstin = input.gstin.trim().toUpperCase();
    if (!email || !mobile) throw new BadRequestException('Enter a valid email and mobile number');

    const [emailUser, mobileUser, vendor] = await Promise.all([
      this.prisma.user.findUnique({ where: { email }, select: { id: true } }),
      this.prisma.user.findUnique({ where: { mobile }, select: { id: true } }),
      this.prisma.vendor.findUnique({ where: { gstin }, select: { id: true } }),
    ]);
    return {
      emailAvailable: !emailUser,
      mobileAvailable: !mobileUser,
      gstinAvailable: !vendor,
    };
  }

  async sendOtp(dto: SellerOtpSendDto, ip?: string) {
    const target = this.normalizeTarget(dto.identifier, dto.channel);
    await this.otp.issue({ channel: dto.channel, target, purpose: OtpPurpose.SIGNUP, ip });
    return {
      message: MESSAGES.OTP_SENT,
      target,
      expiresInSeconds: this.otp.issueResult().expiresInSeconds,
    };
  }

  async verifyOtp(dto: SellerOtpVerifyDto) {
    const target = this.normalizeTarget(dto.identifier, dto.channel);
    await this.otp.verify({ target, purpose: OtpPurpose.SIGNUP, code: dto.code });
    const result = await this.sessions.signVerificationToken(target, OtpPurpose.SIGNUP);
    await this.prisma.sellerVerification.create({
      data: {
        target,
        purpose: OtpPurpose.SIGNUP,
        tokenHash: this.hashToken(result.verificationToken),
        expiresAt: new Date(Date.now() + result.expiresInSeconds * 1000),
      },
    });
    return result;
  }

  verifyGstin(gstin: string) {
    const check = checkGstin(gstin);
    return {
      valid: check.valid,
      gstin: check.gstin,
      pan: check.pan,
      stateCode: check.stateCode,
      state: check.state,
      panCategory: check.pan ? (PAN_ENTITY_TYPES[check.pan[3]] ?? null) : null,
      reason: check.reason,
    };
  }

  validateOnboarding(dto: SellerOnboardingDto) {
    this.validateBusinessIdentity(dto);
    return { valid: true as const, pan: checkGstin(dto.gstin).pan };
  }

  async submit(
    dto: SellerOnboardingDto,
    meta: RequestMeta,
  ): Promise<{ accessToken: string; accessTokenExpiresIn: number; refreshToken?: string; refreshTokenExpiresAt?: Date; user: unknown; vendor: unknown }> {
    const check = this.validateBusinessIdentity(dto);
    const [emailProof, mobileProof] = await Promise.all([
      this.sessions.readVerificationToken(dto.emailVerificationToken, OtpPurpose.SIGNUP),
      this.sessions.readVerificationToken(dto.mobileVerificationToken, OtpPurpose.SIGNUP),
    ]);
    if (emailProof.target !== dto.email || mobileProof.target !== dto.mobile) {
      throw new UnauthorizedException(MESSAGES.VERIFICATION_EXPIRED);
    }

    const [emailUser, mobileUser, existingVendor] = await Promise.all([
      this.prisma.user.findUnique({ where: { email: dto.email }, select: { id: true } }),
      this.prisma.user.findUnique({ where: { mobile: dto.mobile }, select: { id: true } }),
      this.prisma.vendor.findUnique({ where: { gstin: dto.gstin }, select: { id: true } }),
    ]);
    if (emailUser) throw new ConflictException({ message: MESSAGES.EMAIL_TAKEN, field: 'email' });
    if (mobileUser)
      throw new ConflictException({ message: MESSAGES.MOBILE_TAKEN, field: 'mobile' });
    if (existingVendor)
      throw new ConflictException({ message: 'This GSTIN is already registered', field: 'gstin' });

    const now = new Date();
    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const created = await this.prisma
      .$transaction(async (tx) => {
        const consumed = await tx.sellerVerification.updateMany({
          where: {
            tokenHash: {
              in: [
                this.hashToken(dto.emailVerificationToken),
                this.hashToken(dto.mobileVerificationToken),
              ],
            },
            consumedAt: null,
            expiresAt: { gt: now },
          },
          data: { consumedAt: now },
        });
        if (consumed.count !== 2) throw new UnauthorizedException(MESSAGES.VERIFICATION_EXPIRED);
        const user = await tx.user.create({
          data: {
            fullName: dto.fullName,
            email: dto.email,
            mobile: dto.mobile,
            passwordHash,
            passwordChangedAt: now,
            role: UserRole.VENDOR_OWNER,
            mobileVerifiedAt: now,
            emailVerifiedAt: now,
            termsAcceptedAt: now,
            referralCode: this.generateReferralCode(),
          },
        });
        const vendor = await tx.vendor.create({
          data: {
            slug: this.slug(dto.legalName),
            displayName: dto.legalName.slice(0, 120),
            initials: this.initials(dto.legalName),
            legalName: dto.legalName,
            legalEntityType: dto.entityType ?? check.inferredEntityType,
            brandStatus: dto.brandStatus,
            brandOwnerName:
              dto.brandStatus === VendorBrandStatus.LICENSED_SELLER ? dto.brandOwnerName : null,
            gstin: dto.gstin,
            ownerId: user.id,
            status: VendorStatus.PENDING,
            onboardingSubmittedAt: now,
          },
        });
        await tx.vendorKyc.create({
          data: {
            vendorId: vendor.id,
            status: KycStatus.SUBMITTED,
            pan: check.pan,
            gstin: dto.gstin,
            submittedAt: now,
          },
        });
        await tx.vendorAddress.create({
          data: {
            vendorId: vendor.id,
            addressType: VendorAddressType.REGISTERED,
            addressLine: dto.address,
            city: dto.city,
            state: dto.state,
            pincode: dto.pincode,
          },
        });
        return { user, vendor };
      })
      .catch((error: unknown) => {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          const target = String((error.meta?.target as string[] | string | undefined) ?? '');
          if (target.includes('email'))
            throw new ConflictException({ message: MESSAGES.EMAIL_TAKEN, field: 'email' });
          if (target.includes('mobile'))
            throw new ConflictException({ message: MESSAGES.MOBILE_TAKEN, field: 'mobile' });
          if (target.includes('gstin'))
            throw new ConflictException({
              message: 'This GSTIN is already registered',
              field: 'gstin',
            });
        }
        throw error;
      });

    const session = await this.sessions.create(created.user, meta);
    return { ...session, user: this.publicUser(session.user), vendor: await this.vendorView(created.vendor.id) };
  }

  async login(
    identifier: string,
    password: string,
    meta: RequestMeta,
  ): Promise<{ accessToken: string; accessTokenExpiresIn: number; refreshToken?: string; refreshTokenExpiresAt?: Date; user: unknown; vendor: unknown }> {
    const parsed = parseIdentifier(identifier);
    const user = parsed
      ? await this.prisma.user.findFirst({
          where:
            parsed.type === 'email'
              ? { email: parsed.value, deletedAt: null }
              : { mobile: parsed.value, deletedAt: null },
          include: { vendors: { where: { deletedAt: null }, include: { kyc: true }, take: 1 } },
        })
      : null;
    const passwordOk = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
    const vendor = user?.vendors[0];
    if (
      !user ||
      user.role !== UserRole.VENDOR_OWNER ||
      !vendor ||
      !passwordOk ||
      user.status !== UserStatus.ACTIVE
    ) {
      throw new UnauthorizedException(MESSAGES.INVALID_CREDENTIALS);
    }
    if (vendor.status === VendorStatus.SUSPENDED)
      throw new UnauthorizedException(MESSAGES.INVALID_CREDENTIALS);
    const session = await this.sessions.create(user, meta);
    return { ...session, user: this.publicUser(session.user), vendor: await this.vendorView(vendor.id) };
  }

  async profile(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, role: UserRole.VENDOR_OWNER, deletedAt: null },
      include: { vendors: { where: { deletedAt: null }, take: 1, include: { kyc: { select: this.kycSelect() }, addresses: true } } },
    });
    if (!user?.vendors[0]) throw new UnauthorizedException(MESSAGES.SESSION_EXPIRED);
    return { user: this.publicUser(user), vendor: user.vendors[0] };
  }

  async status(userId: string) {
    const result = await this.profile(userId);
    const vendor = result.vendor;
    return {
      onboardingStatus: vendor.onboardingCompletedAt ? 'COMPLETED' : vendor.status,
      vendorStatus: vendor.status,
      kycStatus: vendor.kyc?.status ?? KycStatus.NOT_STARTED,
      submittedAt: vendor.onboardingSubmittedAt,
      rejectionReason: vendor.kyc?.reviewNote ?? null,
      actionRequired: vendor.status === VendorStatus.PENDING,
    };
  }

  refresh(rawToken: string | undefined) {
    return this.sessions.rotate(rawToken, 'storefront').then(async (session) => ({
      ...session,
      user: this.publicUser(session.user),
      vendor: await this.vendorView(session.user.id),
    }));
  }

  revoke(rawToken: string | undefined) {
    return this.sessions.revokeByToken(rawToken);
  }

  private validateBusinessIdentity(dto: SellerOnboardingDto) {
    const check = checkGstin(dto.gstin);
    if (!check.valid || !check.pan || !check.state) {
      throw new BadRequestException({ message: check.reason ?? 'Invalid GSTIN', field: 'gstin' });
    }
    if (check.state !== dto.state) {
      throw new BadRequestException({
        message: `This GSTIN is registered in ${check.state}`,
        field: 'state',
      });
    }
    if (dto.brandStatus === VendorBrandStatus.LICENSED_SELLER && !dto.brandOwnerName) {
      throw new BadRequestException({
        message: 'Brand owner name is required for licensed sellers',
        field: 'brandOwnerName',
      });
    }
    const allowedEntityTypes = this.allowedEntityTypes(check.pan[3]);
    if (dto.entityType && !allowedEntityTypes.includes(dto.entityType)) {
      throw new BadRequestException({
        message: 'Entity type does not match the PAN category',
        field: 'entityType',
      });
    }
    return { ...check, inferredEntityType: dto.entityType ?? allowedEntityTypes[0] };
  }

  private allowedEntityTypes(code: string): VendorLegalEntityType[] {
    if (code === 'C')
      return [VendorLegalEntityType.PRIVATE_LIMITED, VendorLegalEntityType.PUBLIC_LIMITED];
    if (code === 'F') return [VendorLegalEntityType.LLP, VendorLegalEntityType.PARTNERSHIP_FIRM];
    const inferred = PAN_ENTITY_TYPES[code];
    return inferred ? [inferred] : [];
  }

  private normalizeTarget(identifier: string, channel: OtpChannel) {
    const target =
      channel === OtpChannel.EMAIL ? normalizeEmail(identifier) : normalizeMobile(identifier);
    if (!target) throw new BadRequestException('Enter a valid OTP identifier');
    return target;
  }

  private async vendorView(vendorId: string) {
    return this.prisma.vendor.findUnique({
      where: { id: vendorId },
      select: {
        id: true,
        legalName: true,
        displayName: true,
        gstin: true,
        legalEntityType: true,
        brandStatus: true,
        brandOwnerName: true,
        status: true,
        isVerified: true,
        onboardingSubmittedAt: true,
        onboardingCompletedAt: true,
        kyc: { select: this.kycSelect() },
        addresses: true,
      },
    });
  }

  private kycSelect() {
    return {
      status: true,
      pan: true,
      gstin: true,
      panCheck: true,
      gstinCheck: true,
      submittedAt: true,
      reviewedAt: true,
      rejectionReasons: true,
      reviewNote: true,
    } as const;
  }

  private publicUser(user: User) {
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      mobile: user.mobile,
      role: user.role,
      status: user.status,
      emailVerified: Boolean(user.emailVerifiedAt),
      mobileVerified: Boolean(user.mobileVerifiedAt),
      createdAt: user.createdAt,
    };
  }

  private slug(value: string) {
    return `${value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 68)}-${randomBytes(5).toString('hex')}`;
  }

  private initials(value: string) {
    return (
      value
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part[0])
        .join('')
        .slice(0, 4)
        .toUpperCase() || 'SELL'
    );
  }

  private generateReferralCode() {
    return `TL${randomBytes(6).toString('base64url').replace(/[-_]/g, '').slice(0, 10).toUpperCase()}`.slice(
      0,
      12,
    );
  }

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }
}
