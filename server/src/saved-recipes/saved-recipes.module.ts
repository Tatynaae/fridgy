
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import {
  Recipe,
  RecipeIngredient,
  Favorite,
} from '../database/entities/index.js';
import { SavedRecipesController } from './saved-recipes.controller.js';
import { SavedRecipesService } from './saved-recipes.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Recipe,
      RecipeIngredient,
      Favorite,
    ]),
    AuthModule,
  ],
  controllers: [SavedRecipesController],
  providers: [SavedRecipesService],
  exports: [SavedRecipesService],
})
export class SavedRecipesModule {}
