
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { RecipesService } from './recipes.service.js';
import { Recipe } from '../database/entities/recipe.entity.js';
import { Favorite } from '../database/entities/favorite.entity.js';

describe('RecipesService', () => {
  let service: RecipesService;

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
        RecipesService,
        {
          provide: DataSource,
          useValue: {
            transaction: vi.fn(),
            manager: {},
          },
        },
        {
          provide: getRepositoryToken(Recipe),
          useValue: repositoryMock,
        },
        {
          provide: getRepositoryToken(Favorite),
          useValue: repositoryMock,
        },
      ],
    }).compile();

    service = module.get<RecipesService>(RecipesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
