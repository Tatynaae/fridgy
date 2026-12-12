import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import * as argon2 from 'argon2';
import { IsNull, Repository } from 'typeorm';
import { PasswordResetToken } from '../database/entities/password-reset-token.entity.js';
import { RevokedToken } from '../database/entities/revoked-token.entity.js';
import { UsersService } from '../users/users.service.js';
import type { RegisterDto } from './dto/register.dto.js';
import { MailService } from '../mail/mail.service.js';
import { RefreshToken } from '../database/entities/refresh-token.entity.js';

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;
const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,

    @InjectRepository(RevokedToken)
    private readonly revokedTokens: Repository<RevokedToken>,

    @InjectRepository(PasswordResetToken)
    private readonly passwordResetTokens: Repository<PasswordResetToken>,

    @InjectRepository(RefreshToken)
    private readonly refreshTokens: Repository<RefreshToken>,
  ) { }

  async register(dto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(dto.email);

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await argon2.hash(dto.password);

    try {
      const user = await this.usersService.create({
        email: dto.email,
        passwordHash,
        displayName: dto.displayName,
      });

      return {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        createdAt: user.createdAt,
      };
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === '23505'
      ) {
        throw new ConflictException('Email already registered');
      }

      throw error;
    }
  }

  async login(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user?.passwordHash) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await argon2.verify(user.passwordHash, password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.createTokenPair(user.id, user.email, user.tokenVersion);
  }

  private async createTokenPair(
    userId: string,
    email: string,
    tokenVersion: number,
    familyId = randomUUID(),
  ) {
    const refreshToken = randomBytes(64).toString('hex');
    const tokenHash = createHash('sha256')
      .update(refreshToken)
      .digest('hex');

    await this.refreshTokens.save(
      this.refreshTokens.create({
        userId,
        familyId,
        tokenHash,
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
        revokedAt: null,
      }),
    );

    const accessToken = await this.jwtService.signAsync({
      sub: userId,
      email,
      jti: randomUUID(),
      tokenVersion,
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: 900,
    };
  }



  async refresh(refreshToken: string) {
    if (!refreshToken || typeof refreshToken !== 'string') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenHash = createHash('sha256')
      .update(refreshToken)
      .digest('hex');

    const result = await this.refreshTokens.manager.transaction(async (manager) => {
      const repository = manager.getRepository(RefreshToken);

      const currentToken = await repository
        .createQueryBuilder('token')
        .setLock('pessimistic_write')
        .where('token.tokenHash = :tokenHash', { tokenHash })
        .getOne();

      if (!currentToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      if (currentToken.revokedAt) {
        await repository.update(
          { familyId: currentToken.familyId },
          { revokedAt: new Date() },
        );

        // Возвращаем null, чтобы транзакция завершилась успешно
        // и отзыв всей семьи сохранился в БД.
        return null;
      }

      if (currentToken.expiresAt.getTime() <= Date.now()) {
        throw new UnauthorizedException('Refresh token expired');
      }

      const user = await this.usersService.findById(currentToken.userId);

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      currentToken.revokedAt = new Date();
      await repository.save(currentToken);

      const newRefreshToken = randomBytes(64).toString('hex');
      const newTokenHash = createHash('sha256')
        .update(newRefreshToken)
        .digest('hex');

      await repository.save(
        repository.create({
          userId: user.id,
          familyId: currentToken.familyId,
          tokenHash: newTokenHash,
          expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
          revokedAt: null,
        }),
      );

      const accessToken = await this.jwtService.signAsync({
        sub: user.id,
        email: user.email,
        jti: randomUUID(),
        tokenVersion: user.tokenVersion,
      });

      return {
        accessToken,
        refreshToken: newRefreshToken,
        tokenType: 'Bearer',
        expiresIn: 900,
      };
    });

    if (!result) {
      throw new UnauthorizedException('Refresh token reuse detected');
    }

    return result;
  }


  async logout(
    payload: { jti: string; exp: number },
    refreshToken?: string,
    userId?: string,
  ) {
    if (!payload.jti || !payload.exp) {
      throw new UnauthorizedException('Invalid access token');
    }

    const existing = await this.revokedTokens.findOne({
      where: { tokenId: payload.jti },
    });

    if (!existing) {
      await this.revokedTokens.save(
        this.revokedTokens.create({
          tokenId: payload.jti,
          expiresAt: new Date(payload.exp * 1000),
        }),
      );
    }

    if (refreshToken && userId) {
      const tokenHash = createHash('sha256')
        .update(refreshToken)
        .digest('hex');

      await this.refreshTokens.update(
        { tokenHash, userId, revokedAt: IsNull() },
        { revokedAt: new Date() },
      );
    }

    return { message: 'Logged out successfully' };
  }


  async isTokenRevoked(tokenId: string): Promise<boolean> {
    return this.revokedTokens.exists({
      where: { tokenId },
    });
  }

  async getUserTokenVersion(userId: string) {
    const user = await this.usersService.findById(userId);

    if (!user) {
      return null;
    }

    return {
      tokenVersion: user.tokenVersion,
    };
  }

  async getUserProfile(userId: string) {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }


  async forgotPassword(email: string) {
    const startedAt = Date.now();

    const user = await this.usersService.findByEmail(email);

    if (user) {
      const rawToken = randomBytes(32).toString('hex');

      const tokenHash = createHash('sha256')
        .update(rawToken)
        .digest('hex');

      await this.passwordResetTokens.delete({
        userId: user.id,
      });

      await this.passwordResetTokens.save(
        this.passwordResetTokens.create({
          userId: user.id,
          tokenHash,
          expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
          usedAt: null,
        }),
      );

      // Не ждём SMTP: время отправки не должно влиять
      // на время HTTP-ответа.
      void this.mailService
        .sendPasswordResetEmail(user.email, rawToken)
        .catch((error: unknown) => {
          this.logger.error('Failed to send password reset email', error);
        });
    }

    // Минимальное одинаковое время ответа.
    const minimumResponseTime = 500;
    const elapsed = Date.now() - startedAt;
    const remaining = minimumResponseTime - elapsed;

    if (remaining > 0) {
      await new Promise((resolve) => setTimeout(resolve, remaining));
    }

    return {
      message:
        'If an account with this email exists, password reset instructions will be sent.',
    };
  }


  async resetPassword(token: string, newPassword: string) {
    const tokenHash = createHash('sha256').update(token).digest('hex');

    const resetRecord = await this.passwordResetTokens.findOne({
      where: { tokenHash },
    });

    if (
      !resetRecord ||
      resetRecord.usedAt ||
      resetRecord.expiresAt.getTime() <= Date.now()
    ) {
      throw new UnauthorizedException(
        'Invalid or expired password reset token',
      );
    }

    await this.passwordResetTokens.manager.transaction(async (manager) => {
      const lockedToken = await manager
        .createQueryBuilder(PasswordResetToken, 'token')
        .setLock('pessimistic_write')
        .where('token.id = :id', { id: resetRecord.id })
        .getOne();

      if (
        !lockedToken ||
        lockedToken.usedAt ||
        lockedToken.expiresAt.getTime() <= Date.now()
      ) {
        throw new UnauthorizedException(
          'Invalid or expired password reset token',
        );
      }

      const passwordHash = await argon2.hash(newPassword);

      await manager.query(
        `
        UPDATE users
        SET password_hash = $1,
            token_version = token_version + 1
        WHERE id = $2
      `,
        [passwordHash, resetRecord.userId],
      );

      await manager.update(
        RefreshToken,
        {
          userId: resetRecord.userId,
          revokedAt: null,
        },
        {
          revokedAt: new Date(),
        },
      );

      lockedToken.usedAt = new Date();
      await manager.save(PasswordResetToken, lockedToken);
    });

    return { message: 'Password has been reset successfully' };
  }
}
