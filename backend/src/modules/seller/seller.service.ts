import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  KycStatus,
  BrandOnboardingStatus,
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
import { Encryption } from '../../utils/security/security.module';
import { BCRYPT_ROUNDS, MESSAGES } from '../auth/auth.constants';
import { SaveBrandOnboardingDto, SellerOnboardingDto, SellerOtpSendDto, SellerOtpVerifyDto } from './seller.dto';

const DUMMY_PASSWORD_HASH = bcrypt.hashSync('seller-login-timing-equaliser', BCRYPT_ROUNDS);
const MOCK_SELLER_VERIFICATION_TOKEN = 'mock-seller-contact-verification';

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
    private readonly encryption: Encryption,
  ) {}

  async checkAvailability(input: { email: string; mobile: string; gstin: string }) {
    const email = normalizeEmail(input.email);
    const mobile = normalizeMobile(input.mobile);
    const gstin = input.gstin.trim().toUpperCase();
    if (!email || !mobile) throw new BadRequestException('Enter a valid email and mobile number');

    const [emailUser, mobileUser] = await Promise.all([
      this.prisma.user.findUnique({ where: { email }, select: { id: true } }),
      this.prisma.user.findUnique({ where: { mobile }, select: { id: true } }),
    ]);
    return {
      emailAvailable: !emailUser,
      mobileAvailable: !mobileUser,
      // GSTIN/PAN are business identifiers and may be shared across a seller's brands.
      gstinAvailable: true,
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
    const usesDevelopmentMockVerification =
      process.env.NODE_ENV !== 'production' &&
      dto.emailVerificationToken === MOCK_SELLER_VERIFICATION_TOKEN &&
      dto.mobileVerificationToken === MOCK_SELLER_VERIFICATION_TOKEN;
    if (!usesDevelopmentMockVerification) {
      const [emailProof, mobileProof] = await Promise.all([
        this.sessions.readVerificationToken(dto.emailVerificationToken, OtpPurpose.SIGNUP),
        this.sessions.readVerificationToken(dto.mobileVerificationToken, OtpPurpose.SIGNUP),
      ]);
      if (emailProof.target !== dto.email || mobileProof.target !== dto.mobile) {
        throw new UnauthorizedException(MESSAGES.VERIFICATION_EXPIRED);
      }
    }

    const [emailUser, mobileUser] = await Promise.all([
      this.prisma.user.findUnique({ where: { email: dto.email }, select: { id: true } }),
      this.prisma.user.findUnique({ where: { mobile: dto.mobile }, select: { id: true } }),
    ]);
    if (emailUser) throw new ConflictException({ message: MESSAGES.EMAIL_TAKEN, field: 'email' });
    if (mobileUser)
      throw new ConflictException({ message: MESSAGES.MOBILE_TAKEN, field: 'mobile' });

    const now = new Date();
    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const created = await this.prisma
      .$transaction(async (tx) => {
        const consumed = usesDevelopmentMockVerification
          ? { count: 2 }
          : await tx.sellerVerification.updateMany({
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
            // The account-owner field is not collected during onboarding. Keep the
            // existing required user display name populated from the legal entity.
            fullName: dto.legalName.slice(0, 100),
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
            category: 'General',
            initials: this.initials(dto.legalName),
            legalName: dto.legalName,
            legalEntityType: dto.entityType ?? check.inferredEntityType,
            brandStatus: dto.brandStatus,
            brandOwnerName:
              dto.brandStatus === VendorBrandStatus.LICENSED_SELLER ? dto.brandOwnerName : null,
            gstin: dto.gstin,
            ownerId: user.id,
            status: VendorStatus.PENDING,
            onboardingStatus: BrandOnboardingStatus.SUBMITTED,
            onboardingStep: 4,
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
          include: { vendors: { where: { deletedAt: null }, include: { kyc: true }, orderBy: { createdAt: 'asc' } } },
        })
      : null;
    const passwordOk = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
    const vendor = user?.vendors[0];
    if (
      !user ||
      user.role !== UserRole.VENDOR_OWNER ||
      !passwordOk ||
      user.status !== UserStatus.ACTIVE
    ) {
      throw new UnauthorizedException(MESSAGES.INVALID_CREDENTIALS);
    }
    if (vendor?.status === VendorStatus.SUSPENDED)
      throw new UnauthorizedException(MESSAGES.INVALID_CREDENTIALS);
    const session = await this.sessions.create(user, meta);
    return { ...session, user: this.publicUser(session.user), vendor: vendor ? await this.vendorView(vendor.id) : null };
  }

  async profile(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, role: UserRole.VENDOR_OWNER, deletedAt: null },
      include: { vendors: { where: { deletedAt: null }, orderBy: { createdAt: 'asc' }, include: { kyc: { select: this.kycSelect() }, addresses: true } } },
    });
    if (!user) throw new UnauthorizedException(MESSAGES.SESSION_EXPIRED);
    return { user: this.publicUser(user), vendor: user.vendors[0] ?? null, brands: user.vendors };
  }

  async status(userId: string) {
    const result = await this.profile(userId);
    const vendor = result.vendor;
    if (!vendor) {
      return {
        onboardingStatus: 'DRAFT',
        vendorStatus: null,
        kycStatus: KycStatus.NOT_STARTED,
        submittedAt: null,
        rejectionReason: null,
        actionRequired: true,
      };
    }
    return {
      onboardingStatus: vendor.onboardingCompletedAt ? 'COMPLETED' : vendor.status,
      vendorStatus: vendor.status,
      kycStatus: vendor.kyc?.status ?? KycStatus.NOT_STARTED,
      submittedAt: vendor.onboardingSubmittedAt,
      rejectionReason: vendor.kyc?.reviewNote ?? null,
      actionRequired: vendor.status === VendorStatus.PENDING,
    };
  }

  async brands(userId: string) {
    return {
      brands: await this.prisma.vendor.findMany({
        where: { ownerId: userId, deletedAt: null },
        orderBy: { createdAt: 'asc' },
        select: { id: true, displayName: true, slug: true, category: true, logoUrl: true, status: true, onboardingStatus: true, onboardingStep: true, onboardingSubmittedAt: true, onboardingRejectionReason: true },
      }),
    };
  }

  async brandDetails(userId: string, brandId: string) {
    const brand = await this.prisma.vendor.findFirst({ where: { id: brandId, ownerId: userId, deletedAt: null }, include: { kyc: true, addresses: true, onboardingHistory: { orderBy: { changedAt: 'desc' }, take: 20 } } });
    if (!brand) throw new NotFoundException('Brand not found');
    return {
      id: brand.id, name: brand.displayName, slug: brand.slug, category: brand.category, logoUrl: brand.logoUrl,
      status: brand.onboardingStatus, onboardingStep: brand.onboardingStep, rejectionReason: brand.onboardingRejectionReason,
      kyc: brand.kyc ? { pan: brand.kyc.pan, gstin: brand.kyc.gstin, trademarkInformation: brand.kyc.trademarkInformation, status: brand.kyc.status, panCheck: brand.kyc.panCheck, gstinCheck: brand.kyc.gstinCheck, pennyDropCheck: brand.kyc.pennyDropCheck, bankAccountLast4: brand.kyc.bankAccountLast4, ifsc: brand.kyc.ifsc, bankName: brand.kyc.bankName } : null,
      addresses: brand.addresses, history: brand.onboardingHistory,
    };
  }

  async createBrand(userId: string, dto: { name: string; slug: string; category?: string }) {
    const existing = await this.prisma.vendor.findFirst({ where: { OR: [{ displayName: dto.name }, { slug: dto.slug }] }, select: { id: true } });
    if (existing) throw new ConflictException('Brand name or slug is already in use');
    const brand = await this.prisma.$transaction(async (tx) => {
      const created = await tx.vendor.create({ data: { displayName: dto.name, slug: dto.slug, category: dto.category, initials: this.initials(dto.name), ownerId: userId, onboardingStatus: BrandOnboardingStatus.DRAFT, onboardingStep: 1, status: VendorStatus.PENDING } });
      await tx.brandOnboardingHistory.create({ data: { vendorId: created.id, status: BrandOnboardingStatus.DRAFT, step: 1, changedById: userId } });
      return created;
    });
    return this.brandDetails(userId, brand.id);
  }

  async saveBrandStep(userId: string, brandId: string, dto: SaveBrandOnboardingDto) {
    const current = await this.prisma.vendor.findFirst({ where: { id: brandId, ownerId: userId, deletedAt: null }, include: { kyc: true } });
    if (!current) throw new NotFoundException('Brand not found');
    if (current.onboardingStatus === BrandOnboardingStatus.SUBMITTED || current.onboardingStatus === BrandOnboardingStatus.APPROVED) throw new ConflictException('This brand is not editable in its current status');
    if (dto.name || dto.slug) {
      const duplicate = await this.prisma.vendor.findFirst({
        where: {
          id: { not: brandId },
          OR: [
            ...(dto.name ? [{ displayName: dto.name }] : []),
            ...(dto.slug ? [{ slug: dto.slug }] : []),
          ],
        },
        select: { id: true },
      });
      if (duplicate) throw new ConflictException('Brand name or slug is already in use');
    }
    if (dto.accountNumber && dto.confirmAccountNumber && dto.accountNumber !== dto.confirmAccountNumber) throw new BadRequestException({ message: 'Bank account numbers do not match', field: 'confirmAccountNumber' });
    const encryptedAccount = dto.accountNumber ? this.encryption.encrypt(dto.accountNumber) : undefined;
    await this.prisma.$transaction(async (tx) => {
      await tx.vendor.update({ where: { id: brandId }, data: { ...(dto.name ? { displayName: dto.name } : {}), ...(dto.slug ? { slug: dto.slug } : {}), ...(dto.category !== undefined ? { category: dto.category } : {}), onboardingStep: dto.step } });
      await tx.vendorKyc.upsert({ where: { vendorId: brandId }, create: { vendorId: brandId, pan: dto.pan, gstin: dto.gstin, trademarkInformation: dto.trademarkInformation, bankAccountEnc: encryptedAccount, bankAccountLast4: dto.accountNumber?.slice(-4), ifsc: dto.ifsc, bankName: dto.bankName }, update: { pan: dto.pan, gstin: dto.gstin, trademarkInformation: dto.trademarkInformation, ...(encryptedAccount ? { bankAccountEnc: encryptedAccount, bankAccountLast4: dto.accountNumber?.slice(-4) } : {}), ifsc: dto.ifsc, bankName: dto.bankName } });
      await tx.brandOnboardingHistory.create({ data: { vendorId: brandId, status: current.onboardingStatus, step: dto.step, changedById: userId } });
    });
    return this.brandDetails(userId, brandId);
  }

  async submitBrand(userId: string, brandId: string) {
    const current = await this.prisma.vendor.findFirst({ where: { id: brandId, ownerId: userId, deletedAt: null }, include: { kyc: true } });
    if (!current) throw new NotFoundException('Brand not found');
    if (!current.kyc?.pan || !current.kyc.gstin || !current.kyc.bankAccountEnc || current.onboardingStep < 4) throw new BadRequestException('Complete all onboarding steps before submitting');
    await this.prisma.$transaction(async (tx) => {
      await tx.vendor.update({ where: { id: brandId }, data: { onboardingStatus: BrandOnboardingStatus.SUBMITTED, onboardingSubmittedAt: new Date(), onboardingRejectionReason: null } });
      await tx.brandOnboardingHistory.create({ data: { vendorId: brandId, status: BrandOnboardingStatus.SUBMITTED, step: 4, changedById: userId } });
    });
    return this.brandDetails(userId, brandId);
  }

  async resubmitBrand(userId: string, brandId: string) { return this.submitBrand(userId, brandId); }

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
        category: true,
        slug: true,
        gstin: true,
        legalEntityType: true,
        brandStatus: true,
        brandOwnerName: true,
        status: true,
        isVerified: true,
        onboardingSubmittedAt: true,
        onboardingCompletedAt: true,
        onboardingStatus: true,
        onboardingStep: true,
        onboardingRejectionReason: true,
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
