
import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { SavedRecipesService } from './saved-recipes.service.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    jti: string;
    exp: number;
  };
}

@Controller('recipes/saved')
@UseGuards(JwtAuthGuard)
export class SavedRecipesController {
  constructor(private readonly recipesService: SavedRecipesService) {}

  @Get()
  findSaved(@Req() req: AuthenticatedRequest) {
    return this.recipesService.findSaved(req.user.id);
  }

  @Post()
  save(
    @Req() req: AuthenticatedRequest,
    @Body() body: Parameters<SavedRecipesService['save']>[1],
  ) {
    return this.recipesService.save(req.user.id, body);
  }

  @Delete()
  remove(
    @Req() req: AuthenticatedRequest,
    @Query('recipeId') recipeId: string,
  ) {
    return this.recipesService.remove(req.user.id, recipeId);
  }
}
