
import {
    BadRequestException,
    Injectable,
    InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
    Scan,
    ScanIngredient,
    ScanStatus,
    User,
    Recipe,
    RecipeIngredient,
    RecipeSource,
    RecipeDifficulty,
} from '../database/entities/index.js';
import { AiService } from '../ai/ai.service.js';
import { StorageService, isImageMimeType } from '../storage/storage.service.js';



interface CreateScanInput {
    userId: string;
    file: Express.Multer.File;
    description?: string;
    language?: string;
}

@Injectable()
export class ScansService {
    constructor(
        @InjectRepository(Scan)
        private readonly scansRepository: Repository<Scan>,

        @InjectRepository(ScanIngredient)
        private readonly ingredientsRepository: Repository<ScanIngredient>,

        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,

        @InjectRepository(Recipe)
        private readonly recipesRepository: Repository<Recipe>,

        @InjectRepository(RecipeIngredient)
        private readonly recipeIngredientsRepository: Repository<RecipeIngredient>,

        private readonly aiService: AiService,
        private readonly storageService: StorageService,
    ) { }


    async create(input: CreateScanInput) {
        const { userId, file, description, language } = input;

        if (!isImageMimeType(file.mimetype)) {
            throw new BadRequestException('Unsupported image format');
        }

        const scan = await this.scansRepository.save(
            this.scansRepository.create({
                userId,
                description: description ?? null,
                status: ScanStatus.Pending,
                imagePath: null,
            }),
        );

        try {
            const imagePath = await this.storageService.saveImage(
                'scans',
                file.buffer,
                file.mimetype,
            );

            scan.imagePath = imagePath;
            scan.status = ScanStatus.Processing;
            await this.scansRepository.save(scan);

            const user = await this.usersRepository.findOne({
                where: { id: userId },
            });

            const analysis = await this.aiService.analyzeScan({
                image: {
                    data: file.buffer.toString('base64'),
                    mediaType: file.mimetype,
                },
                description: description ?? null,
                preferences: user?.preferences ?? {},
                language: language ?? 'ru',
            });

            // Сохраняем распознанные ингредиенты
            const ingredients = analysis.ingredients.map((ingredient) =>
                this.ingredientsRepository.create({
                    scanId: scan.id,
                    name: ingredient.name,
                    quantity: ingredient.quantity?.toString() ?? null,
                    unit: ingredient.unit,
                    confidence: ingredient.confidence,
                }),
            );

            if (ingredients.length > 0) {
                await this.ingredientsRepository.save(ingredients);
            }

            // Сохраняем сгенерированные рецепты
            const savedRecipes: Recipe[] = [];

            for (const generated of analysis.recipes) {
                const recipe = await this.recipesRepository.save(
                    this.recipesRepository.create({
                        userId,
                        scanId: scan.id,
                        source: RecipeSource.Scan,
                        title: generated.title,
                        description: generated.description,
                        instructions: generated.instructions,
                        prepTimeMinutes: generated.prepTimeMinutes,
                        cookTimeMinutes: generated.cookTimeMinutes,
                        servings: generated.servings,
                        difficulty: generated.difficulty as RecipeDifficulty,
                        calories: generated.calories,
                        cuisine: generated.cuisine,
                        tags: generated.tags,
                        imageUrl: null,
                    }),
                );

                // Сохраняем ингредиенты конкретного рецепта
                const recipeIngredients = generated.ingredients.map(
                    (ingredient, index) =>
                        this.recipeIngredientsRepository.create({
                            recipeId: recipe.id,
                            position: index,
                            name: ingredient.name,
                            quantity: ingredient.quantity?.toString() ?? null,
                            unit: ingredient.unit,
                            note: ingredient.note,
                            isAvailable: ingredient.isAvailable,
                        }),
                );

                if (recipeIngredients.length > 0) {
                    await this.recipeIngredientsRepository.save(recipeIngredients);
                }

                savedRecipes.push({
                    ...recipe,
                    ingredients: recipeIngredients,
                });
            }

            // Завершаем сканирование только после сохранения всех данных
            scan.aiResponse = analysis;
            scan.status = ScanStatus.Completed;
            scan.error = null;

            await this.scansRepository.save(scan);

            return {
                ...scan,
                ingredients,
                recipes: savedRecipes,
            };
        } catch (error) {
            scan.status = ScanStatus.Failed;
            scan.error =
                error instanceof Error
                    ? error.message
                    : 'Scan processing failed';

            await this.scansRepository.save(scan);

            throw new InternalServerErrorException(
                'Failed to analyze image',
            );
        }
    }

    async findAll(userId: string) {
        return this.scansRepository.find({
            where: { userId },
            relations: {
                ingredients: true,
            },
            order: {
                createdAt: 'DESC',
            },
        });
    }

    async findOne(userId: string, scanId: string) {
        return this.scansRepository.findOne({
            where: { id: scanId, userId },
            relations: {
                ingredients: true,
                recipes: true,
            },
        });
    }

    async deleteAll(userId: string) {
        const scans = await this.scansRepository.find({
            where: { userId },
        });

        for (const scan of scans) {
            if (scan.imagePath) {
                await this.storageService.delete(scan.imagePath);
            }

            await this.scansRepository.remove(scan);
        }

        return {
            message: 'Scans deleted successfully',
            deletedCount: scans.length,
        };
    }
}
