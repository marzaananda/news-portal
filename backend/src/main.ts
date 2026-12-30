import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  });
  app.setGlobalPrefix('api'); // ✅ TAMBAHKAN INI
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // buang field liar yang tidak ada di DTO
      forbidNonWhitelisted: true, // tolak request jika ada field tak dikenal
      transform: true, // otomatis konversi tipe (misal query string ke number)
    }),
  );

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`Backend running on port ${port}`);
}
bootstrap();