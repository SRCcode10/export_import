import { Injectable, OnApplicationShutdown } from '@nestjs/common';
import { database } from './database.js';

@Injectable()
export class DatabaseLifecycleService implements OnApplicationShutdown {
  async onApplicationShutdown() {
    await database.client.end();
  }
}
