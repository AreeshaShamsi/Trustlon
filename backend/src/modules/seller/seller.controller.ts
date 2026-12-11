import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { UserRole } from '@prisma/client';
import type { Request, Response } from 'express';
import { CurrentUser, Roles } from '../../middlewares/auth/decorators';
import { AuthUser } from '../../middlewares/auth/auth-user';
import { JwtAuthGuard } from '../../middlewares/auth/jwt-auth.guard';
import { RolesGuard } from '../../middlewares/auth/roles.guard';
import { RefreshCookie } from '../auth/refresh-cookie';
import { SellerService } from './seller.service';
import {
  SellerAvailabilityDto,
  SellerGstinDto,
  SellerLoginDto,
  SellerOnboardingDto,
  SellerOtpSendDto,
  SellerOtpVerifyDto,
} from './seller.dto';

@Controller('seller')
export class SellerController {
  constructor(
    private readonly seller: SellerService,
    private readonly cookie: RefreshCookie,
  ) {}

  @Post('onboarding/check-availability')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  checkAvailability(@Body() dto: SellerAvailabilityDto) {
    return this.seller.checkAvailability(dto);
  }

  @Post('onboarding/otp/send')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  sendOtp(@Body() dto: SellerOtpSendDto, @Req() req: Request) {
    return this.seller.sendOtp(dto, req.ip);
  }

  @Post('onboarding/otp/verify')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  verifyOtp(@Body() dto: SellerOtpVerifyDto) {
    return this.seller.verifyOtp(dto);
  }

  @Post('onboarding/gstin/verify')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  verifyGstin(@Body() dto: SellerGstinDto) {
    return this.seller.verifyGstin(dto.gstin);
  }

  @Post('onboarding/validate')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  validate(@Body() dto: SellerOnboardingDto) {
    return this.seller.validateOnboarding(dto);
  }

  @Post('onboarding/submit')
  @Throttle({ default: { limit: 3, ttl: 60 * 60_000 } })
  async submit(
    @Body() dto: SellerOnboardingDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.seller.submit(dto, meta(req));
    this.setRefreshCookie(result, res);
    return response(result);
  }

  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async login(
    @Body() dto: SellerLoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.seller.login(dto.identifier, dto.password, meta(req));
    this.setRefreshCookie(result, res);
    return response(result);
  }

  @Get('auth/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VENDOR_OWNER)
  me(@CurrentUser() user: AuthUser) {
    return this.seller.profile(user.id);
  }

  @Get('onboarding/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VENDOR_OWNER)
  status(@CurrentUser() user: AuthUser) {
    return this.seller.status(user.id);
  }

  @Post('auth/logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VENDOR_OWNER)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const raw = this.cookie.read(req);
    if (raw) await this.seller.revoke(raw);
    this.cookie.clear(res);
  }

  @Post('auth/refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.seller.refresh(this.cookie.read(req));
    this.setRefreshCookie(result, res);
    return response(result);
  }

  private setRefreshCookie(
    result: { refreshToken?: string; refreshTokenExpiresAt?: Date },
    res: Response,
  ) {
    if (result.refreshToken && result.refreshTokenExpiresAt) {
      this.cookie.set(res, result.refreshToken, result.refreshTokenExpiresAt);
    }
  }
}

function meta(req: Request) {
  const userAgent = req.headers['user-agent'];
  return { ip: req.ip, userAgent: typeof userAgent === 'string' ? userAgent : undefined };
}

function response(result: {
  accessToken: string;
  accessTokenExpiresIn: number;
  user: unknown;
  vendor: unknown;
}) {
  return {
    accessToken: result.accessToken,
    expiresInSeconds: result.accessTokenExpiresIn,
    user: result.user,
    vendor: result.vendor,
  };
}
