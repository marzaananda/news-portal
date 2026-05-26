// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  
  // Helmet untuk keamanan header HTTP
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
  }));
  
  // CORS - batasi domain yang bisa akses
  app.enableCors({
    origin: [
      'http://localhost:3000',           // Local development
      'http://localhost:5173',           // Vite default
      'http://localhost:8080',           // Alternatif
      'https://your-frontend-domain.vercel.app', // Nanti ganti dengan domain frontend
      /\.railway\.app$/,                 // Allow all railway subdomains
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    credentials: true,
    optionsSuccessStatus: 200,
  });
  
  // Global validation pipe
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    disableErrorMessages: process.env.NODE_ENV === 'production', // Matikan detail error di production
  }));
  
  // Serve static files
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });
  
  app.setGlobalPrefix('api');
  
  await app.listen(process.env.PORT || 3000);
  console.log('🚀 Application is running on: http://localhost:3000');
  console.log('🔒 Security features enabled: Helmet, Rate Limiting, CORS');
}
bootstrap();