import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { readTlsOptions } from './tls-options.js';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './auth.js';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';

async function bootstrap() {
  const httpsOptions = readTlsOptions(process.env.COUNT_TLS_BUNDLE);
  if (process.env.PORT === '443' && !httpsOptions) {
    throw new Error('TLS bundle required for HTTPS port');
  }
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    httpsOptions,
    bodyParser: false,
  });
  if (process.env.NODE_ENV !== 'production') {
    app.enableCors({ origin: 'http://localhost:5173', credentials: true });
  }
  app
    .getHttpAdapter()
    .getInstance()
    .all('/api/auth/*splat', toNodeHandler(auth));
  app.useBodyParser('json');
  app.useBodyParser('urlencoded', { extended: true });
  app.useStaticAssets(join(process.cwd(), 'frontend', 'dist'));
  await app.listen(process.env.PORT ?? (httpsOptions ? 443 : 3000));
}
await bootstrap();
