
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AiModule } from './ai/ai.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { databaseOptions } from './database/database.config.js';
import { User } from './database/entities/index.js';
import { RetentionModule } from './retention/retention.module.js';
import { StorageModule } from './storage/storage.module.js';
import { UsersModule } from './users/users.module.js';
import { UsersHttpModule } from './users/users-http.module.js';
import { AuthModule } from './auth/auth.module.js';
import { MailModule } from './mail/mail.module.js';
import { validateEnv } from './config/env.validation.js';
import { RecipesModule } from './recipes/recipes.module.js';
import { ScansModule } from './scans/scans.module.js';
import { SavedRecipesModule } from './saved-recipes/saved-recipes.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        ...databaseOptions(),
        migrationsRun: true,
      }),
    }),
    TypeOrmModule.forFeature([User]),
    ScheduleModule.forRoot(),
    UsersModule,
    UsersHttpModule,
    StorageModule,
    RetentionModule,
    AiModule,
    AuthModule,
    MailModule,
    RecipesModule,
    ScansModule,
    SavedRecipesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
