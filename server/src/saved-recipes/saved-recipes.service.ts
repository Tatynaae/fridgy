
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import {
  Favorite,
  Recipe,
  RecipeDifficulty,
  RecipeIngredient,
  RecipeSource,
} from '../database/entities/index.js';

interface SaveRecipeInput {
  recipeId?: string;
  recipe?: {
    title: string;
    description?: string | null;
    instructions: string[];
    prepTimeMinutes?: number | null;
    cookTimeMinutes?: number | null;
    servings?: number | null;
    difficulty?: RecipeDifficulty | null;
    calories?: number | null;
    cuisine?: string | null;
    tags?: string[];
    imageUrl?: string | null;
    ingredients: {
      name: string;
      quantity?: number | null;
      unit?: string | null;
      note?: string | null;
      isAvailable?: boolean;
    }[];
  };
}

@Injectable()
export class SavedRecipesService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(Recipe)
    private readonly recipesRepository: Repository<Recipe>,

    @InjectRepository(Favorite)
    private readonly favoritesRepository: Repository<Favorite>,
  ) {}

  async findSaved(userId: string) {
    const favorites = await this.favoritesRepository.find({
      where: { userId },
      relations: {
        recipe: {
          ingredients: true,
        },
      },
      order: {
        createdAt: 'DESC',
      },
    });

    return favorites.map((favorite) => favorite.recipe);
  }

  async save(userId: string, input: SaveRecipeInput) {
    if (!input.recipeId && !input.recipe) {
      throw new BadRequestException(
        'Provide recipeId or recipe data',
      );
    }

    if (input.recipeId && input.recipe) {
      throw new BadRequestException(
        'Provide either recipeId or recipe data, not both',
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const recipes = manager.getRepository(Recipe);
      const ingredients = manager.getRepository(RecipeIngredient);
      const favorites = manager.getRepository(Favorite);

      let recipe: Recipe;

      if (input.recipeId) {
        const existing = await recipes.findOne({
          where: {
            id: input.recipeId,
            userId,
          },
        });

        if (!existing) {
          throw new NotFoundException('Recipe not found');
        }

        recipe = existing;
      } else {
        const data = input.recipe!;

        if (!data.title?.trim()) {
          throw new BadRequestException('Recipe title is required');
        }

        recipe = await recipes.save(
          recipes.create({
            userId,
            scanId: null,
            source: RecipeSource.Suggestion,
            title: data.title.trim(),
            description: data.description ?? null,
            instructions: data.instructions ?? [],
            prepTimeMinutes: data.prepTimeMinutes ?? null,
            cookTimeMinutes: data.cookTimeMinutes ?? null,
            servings: data.servings ?? null,
            difficulty: data.difficulty ?? null,
            calories: data.calories ?? null,
            cuisine: data.cuisine ?? null,
            tags: data.tags ?? [],
            imageUrl: data.imageUrl ?? null,
          }),
        );

        if (data.ingredients?.length) {
          const recipeIngredients = data.ingredients.map(
            (ingredient, index) =>
              ingredients.create({
                recipeId: recipe.id,
                position: index,
                name: ingredient.name,
                quantity:
                  ingredient.quantity?.toString() ?? null,
                unit: ingredient.unit ?? null,
                note: ingredient.note ?? null,
                isAvailable: ingredient.isAvailable ?? true,
              }),
          );

          await ingredients.save(recipeIngredients);
        }
      }

      const existingFavorite = await favorites.findOne({
        where: {
          userId,
          recipeId: recipe.id,
        },
      });

      if (!existingFavorite) {
        await favorites.save(
          favorites.create({
            userId,
            recipeId: recipe.id,
          }),
        );
      }

      return recipes.findOne({
        where: { id: recipe.id, userId },
        relations: { ingredients: true },
      });
    });
  }

  async remove(userId: string, recipeId: string) {
    if (!recipeId) {
      throw new BadRequestException('recipeId is required');
    }

    const favorite = await this.favoritesRepository.findOne({
      where: { userId, recipeId },
    });

    if (!favorite) {
      throw new NotFoundException('Saved recipe not found');
    }

    await this.favoritesRepository.remove(favorite);

    return {
      message: 'Recipe removed from saved recipes',
      recipeId,
    };
  }
}
