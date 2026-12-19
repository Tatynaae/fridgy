
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ScansService } from './scans.service.js';
import { Scan } from '../database/entities/scan.entity.js';
import { ScanIngredient } from '../database/entities/scan-ingredient.entity.js';
import { User } from '../database/entities/user.entity.js';
import { Recipe } from '../database/entities/recipe.entity.js';
import { RecipeIngredient } from '../database/entities/recipe-ingredient.entity.js';
import { AiService } from '../ai/ai.service.js';
import { StorageService } from '../storage/storage.service.js';

describe('ScansService', () => {
  let service: ScansService;

  const repositoryMock = {
    find: vi.fn(),
    findOne: vi.fn(),
    findOneBy: vi.fn(),
    save: vi.fn(),
    create: vi.fn(),
    delete: vi.fn(),
    remove: vi.fn(),
    update: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScansService,
        { provide: getRepositoryToken(Scan), useValue: repositoryMock },
        { provide: getRepositoryToken(ScanIngredient), useValue: repositoryMock },
        { provide: getRepositoryToken(User), useValue: repositoryMock },
        { provide: getRepositoryToken(Recipe), useValue: repositoryMock },
        { provide: getRepositoryToken(RecipeIngredient), useValue: repositoryMock },
        { provide: AiService, useValue: {} },
        { provide: StorageService, useValue: {} },
      ],
    }).compile();

    service = module.get<ScansService>(ScansService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
