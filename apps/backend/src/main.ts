import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { getEnvironment } from './config/env.js';
import { configureHttpApplication } from './configure-http.js';

async function bootstrap() {
  const environment = getEnvironment();
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  configureHttpApplication(app);

  app.enableShutdownHooks();
  await app.listen(environment.PORT);
}
void bootstrap();
