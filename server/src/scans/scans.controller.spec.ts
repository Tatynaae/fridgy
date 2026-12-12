
import { Test, TestingModule } from '@nestjs/testing';
import { ScansController } from './scans.controller.js';
import { ScansService } from './scans.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

describe('ScansController', () => {
  let controller: ScansController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ScansController],
      providers: [
        {
          provide: ScansService,
          useValue: {},
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ScansController>(ScansController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
