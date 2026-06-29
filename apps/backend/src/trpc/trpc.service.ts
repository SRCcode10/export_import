import { Injectable } from '@nestjs/common';
import { appRouter } from '@importexport/api';
import type { AppRouter } from '@importexport/api';

@Injectable()
export class TrpcService {
  trpc: AppRouter = appRouter;
}
