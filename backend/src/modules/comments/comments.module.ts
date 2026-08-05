// backend/src/modules/comments/comments.module.ts
import { Module } from '@nestjs/common';
import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { NotificationsModule } from '../notification/notifications.module'; // ✅ Import

@Module({
  imports: [
    PrismaModule,
    NotificationsModule, // ✅ Tambahkan
  ],
  controllers: [CommentsController],
  providers: [CommentsService],
  exports: [CommentsService],
})
export class CommentsModule {}