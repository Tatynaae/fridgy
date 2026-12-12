
import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    Post,
    Req,
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { isImageMimeType } from '../storage/storage.service.js';
import { ScansService } from './scans.service.js';

interface AuthenticatedRequest extends Request {
    user: {
        id: string;
        email: string;
        jti: string;
        exp: number;
    };
}

@Controller('scans')
@UseGuards(JwtAuthGuard)
export class ScansController {
    constructor(private readonly scansService: ScansService) { }

    @Post()
    @UseInterceptors(
        FileInterceptor('file', {
            limits: {
                fileSize: 10 * 1024 * 1024,
            },
            fileFilter: (_req, file, callback) => {
                if (!isImageMimeType(file.mimetype)) {
                    return callback(
                        new BadRequestException('Unsupported image format'),
                        false,
                    );
                }

                callback(null, true);
            },
        }),
    )
    async create(
        @UploadedFile() file: Express.Multer.File,
        @Body('description') description: string | undefined,
        @Body('language') language: string | undefined,
        @Req() req: AuthenticatedRequest,
    ) {
        if (!file) {
            throw new BadRequestException('Image file is required');
        }

        return this.scansService.create({
            userId: req.user.id,
            file,
            description,
            language,
        });
    }

    @Get()
    async findAll(@Req() req: AuthenticatedRequest) {
        return this.scansService.findAll(req.user.id);
    }

    @Delete()
    async deleteAll(@Req() req: AuthenticatedRequest) {
        return this.scansService.deleteAll(req.user.id);
    }
}
