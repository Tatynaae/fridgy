
import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Request, Response } from 'express';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { Scan } from '../database/entities/index.js';
import { StorageService } from '../storage/storage.service.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    jti: string;
    exp: number;
  };
}

const MIME_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
};

@Controller('uploads')
@UseGuards(JwtAuthGuard)
export class UploadsController {
  constructor(
    @InjectRepository(Scan)
    private readonly scansRepository: Repository<Scan>,
    private readonly storageService: StorageService,
  ) {}

  @Get('{*key}')
  async getImage(
    @Param('key') key: string | string[],
    @Req() req: AuthenticatedRequest,
    @Res() res: Response,
  ) {
    const imagePath = Array.isArray(key) ? key.join('/') : key;

    if (!imagePath) {
      throw new NotFoundException('Image not found');
    }

    // Проверяем, что изображение принадлежит пользователю
    const scan = await this.scansRepository.findOne({
      where: {
        imagePath,
        userId: req.user.id,
      },
    });

    if (!scan) {
      throw new NotFoundException('Image not found');
    }

    const extension = imagePath.split('.').pop()?.toLowerCase();
    const contentType = extension
      ? MIME_TYPES[extension]
      : undefined;

    if (!contentType) {
      throw new NotFoundException('Image not found');
    }

    try {
      const image = await this.storageService.read(imagePath);

      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Length', image.length);
      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');

      return res.send(image);
    } catch {
      throw new NotFoundException('Image not found');
    }
  }
}
