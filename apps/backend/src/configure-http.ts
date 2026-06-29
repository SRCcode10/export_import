import type { INestApplication } from '@nestjs/common';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './auth/auth.js';

function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const color =
      res.statusCode >= 500
        ? '\x1b[31m'
        : res.statusCode >= 400
          ? '\x1b[33m'
          : res.statusCode >= 300
            ? '\x1b[36m'
            : '\x1b[32m';
    const reset = '\x1b[0m';
    console.log(
      `${color}[HTTP]${reset} ${req.method} ${req.originalUrl} → ${color}${res.statusCode}${reset} (${duration}ms)`,
    );
  });
  next();
}

export function configureHttpApplication(app: INestApplication) {
  const expressApp = app.getHttpAdapter().getInstance() as express.Express;

  // Log every request — must be registered before all other middleware
  expressApp.use(requestLogger);

  expressApp.all('/api/auth/*splat', toNodeHandler(auth));
  expressApp.use(express.json({ limit: '1mb' }));
  expressApp.use(express.urlencoded({ extended: true, limit: '1mb' }));
}
