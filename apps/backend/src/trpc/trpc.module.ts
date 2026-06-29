import { Module } from '@nestjs/common';
import { TrpcService } from './trpc.service.js';
import { TrpcController } from './trpc.controller.js';

@Module({
  providers: [TrpcService],
  controllers: [TrpcController],
})
export class TrpcModule {}
