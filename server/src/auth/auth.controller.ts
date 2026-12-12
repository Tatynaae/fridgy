
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { registerSchema } from './dto/register.dto.js';
import { loginSchema } from './dto/login.dto.js';
import { forgotPasswordSchema } from './dto/forgot-password.dto.js';
import { resetPasswordSchema } from './dto/reset-password.dto.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { Throttle } from '@nestjs/throttler';

type AuthenticatedRequest = Request & {
  user: {
    id: string;
    email: string;
    jti: string;
    exp: number;
  };
};

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('register')
  async register(@Body() body: unknown) {
    const result = registerSchema.safeParse(body);

    if (!result.success) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: result.error.issues,
      });
    }

    return this.authService.register(result.data);
  }

  @Post('login')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(@Body() body: unknown) {
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: result.error.issues,
      });
    }

    return this.authService.login(
      result.data.email,
      result.data.password,
    );
  }

  @Post('refresh')
  async refresh(@Body() body: unknown) {
    if (
      typeof body !== 'object' ||
      body === null ||
      !('refreshToken' in body) ||
      typeof body.refreshToken !== 'string' ||
      body.refreshToken.length === 0
    ) {
      throw new BadRequestException('Refresh token is required');
    }

    return this.authService.refresh(body.refreshToken);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@Req() request: AuthenticatedRequest) {
    const user = await this.authService.getUserProfile(request.user.id);

    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      preferences: user.preferences,
    };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  logout(
    @Req() request: AuthenticatedRequest,
    @Body() body: { refreshToken?: string },
  ) {
    return this.authService.logout(
      {
        jti: request.user.jti,
        exp: request.user.exp,
      },
      body?.refreshToken,
      request.user.id,
    );
  }

  @Post('forgot-password')
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  async forgotPassword(@Body() body: unknown) {
    const result = forgotPasswordSchema.safeParse(body);

    if (!result.success) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: result.error.issues,
      });
    }

    return this.authService.forgotPassword(result.data.email);
  }

  @Post('reset-password')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async resetPassword(@Body() body: unknown) {
    const result = resetPasswordSchema.safeParse(body);

    if (!result.success) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: result.error.issues,
      });
    }

    return this.authService.resetPassword(
      result.data.token,
      result.data.newPassword,
    );
  }
}
