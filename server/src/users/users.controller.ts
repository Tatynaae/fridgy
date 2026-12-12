
import {
    BadRequestException,
    Controller,
    Patch,
    Body,
    Req,
    UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { z } from 'zod';
import { UsersService } from './users.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

type AuthenticatedRequest = Request & {
    user: {
        id: string;
    };
};

const updateProfileSchema = z.object({
    displayName: z.string().trim().min(1).max(100).optional(),
    preferences: z.record(z.string(), z.unknown()).optional(),
}).strict().refine(
    (data) => data.displayName !== undefined ||
        data.preferences !== undefined,
    { message: 'At least one field is required' },
);

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Patch('me')
    async updateProfile(
        @Req() request: AuthenticatedRequest,
        @Body() body: unknown,
    ) {
        const result = updateProfileSchema.safeParse(body);

        if (!result.success) {
            throw new BadRequestException({
                message: 'Validation failed',
                errors: result.error.issues,
            });
        }

        const user = await this.usersService.updateProfile(
            request.user.id,
            result.data,
        );

        return {
            id: user.id,
            email: user.email,
            displayName: user.displayName,
            preferences: user.preferences,
            updatedAt: user.updatedAt,
        };
    }
}
