// src/modules/likes/likes.module.ts
import { Module } from '@nestjs/common';
import { LikesController } from './likes.controller';
import { LikesService } from './likes.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { NotificationsModule } from '../notification/notifications.module'; // ✅ Import

@Module({
  imports: [PrismaModule, NotificationsModule], // ✅ Tambahkan
  controllers: [LikesController],
  providers: [LikesService],
  exports: [LikesService],
})
export class LikesModule {}