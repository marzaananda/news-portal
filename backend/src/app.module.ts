// src/app.module.ts
import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config'; // Tambahkan ini
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module'; // Tambahkan ini
import { AppController } from './app.controller';
import { PrismaClientExceptionFilter } from './common/filters/prisma-client-exception.filter';

@Module({
  imports: [
    ConfigModule.forRoot({ // Tambahkan ConfigModule
      isGlobal: true, // Biar bisa dipakai di mana saja
    }),
    PrismaModule,
    AuthModule, // Tambahkan AuthModule
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_FILTER,
      useClass: PrismaClientExceptionFilter,
    },
  ],
})
export class AppModule {}