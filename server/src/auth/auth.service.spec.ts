
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service.js';
import { UsersService } from '../users/users.service.js';
import { MailService } from '../mail/mail.service.js';
import { RevokedToken } from '../database/entities/revoked-token.entity.js';
import { PasswordResetToken } from '../database/entities/password-reset-token.entity.js';
import { RefreshToken } from '../database/entities/refresh-token.entity.js';

describe('AuthService', () => {
  let service: AuthService;

  const usersServiceMock = {
    findByEmail: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
  };

  const jwtServiceMock = {
    signAsync: vi.fn(),
    verifyAsync: vi.fn(),
  };

  const mailServiceMock = {
    sendPasswordResetEmail: vi.fn(),
  };

  const repositoryMock = {
    findOne: vi.fn(),
    find: vi.fn(),
    save: vi.fn(),
    delete: vi.fn(),
    exists: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersServiceMock },
        { provide: JwtService, useValue: jwtServiceMock },
        { provide: MailService, useValue: mailServiceMock },
        {
          provide: getRepositoryToken(RevokedToken),
          useValue: repositoryMock,
        },
        {
          provide: getRepositoryToken(PasswordResetToken),
          useValue: repositoryMock,
        },
        {
          provide: getRepositoryToken(RefreshToken),
          useValue: repositoryMock,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
