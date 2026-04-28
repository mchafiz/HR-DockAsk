import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const frontendUrl = process.env.FRONTEND_URL?.replace(/\/$/, '');
  app.enableCors({
    origin: [
      /^http:\/\/localhost(:\d+)?$/,
      frontendUrl,
    ].filter(Boolean),
    credentials: true,
  });
  await app.listen(3001);
  console.log('DocAsk API running on :3001');
}
bootstrap();
