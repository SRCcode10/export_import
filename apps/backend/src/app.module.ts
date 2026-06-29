import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { getEnvironment } from './config/env.js';
import { DatabaseLifecycleService } from './database/database-lifecycle.service.js';
import { TrpcModule } from './trpc/trpc.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: () => getEnvironment(),
    }),
    TrpcModule,
  ],
  controllers: [AppController],
  providers: [AppService, DatabaseLifecycleService],
})
export class AppModule {}
