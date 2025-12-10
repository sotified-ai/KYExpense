import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as fs from 'fs';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  if (!fs.existsSync('./storage/receipts')) {
    fs.mkdirSync('./storage/receipts', { recursive: true });
  }

  app.enableCors();
  await app.listen(process.env.PORT || 3000);
}
bootstrap();
