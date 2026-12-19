
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { AiModule } from '../ai/ai.module.js';
import {
  Scan,
  ScanIngredient,
  User,
  Recipe,
  RecipeIngredient,
} from '../database/entities/index.js';
import { ScansController } from './scans.controller.js';
import { ScansService } from './scans.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Scan,
      ScanIngredient,
      User,
      Recipe,
      RecipeIngredient,
    ]),
    AuthModule,
    AiModule,
  ],
  controllers: [ScansController],
  providers: [ScansService],
  exports: [ScansService],
})
export class ScansModule { }
