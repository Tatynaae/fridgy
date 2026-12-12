
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { MailService } from './mail.service.js';

describe('MailService', () => {
  let service: MailService;

  const configServiceMock = {
    get: vi.fn((key: string) => {
      const config: Record<string, string> = {
        SMTP_HOST: 'localhost',
        SMTP_USER: 'test@example.com',
        SMTP_PASSWORD: 'test-password',
      };

      return config[key];
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MailService,
        { provide: ConfigService, useValue: configServiceMock },
      ],
    }).compile();

    service = module.get<MailService>(MailService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
