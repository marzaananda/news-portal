// backend/src/modules/articles/articles.module.ts
import { Module } from '@nestjs/common';
import { ArticlesController } from './articles.controller';
import { ArticlesService } from './articles.service';
import { CommentsService } from '../comments/comments.service'; // ✅ Import CommentsService
import { PrismaModule } from '../../prisma/prisma.module';
import { NotificationsModule } from '../notification/notifications.module'; // ✅ Import NotificationsModule

@Module({
  imports: [
    PrismaModule,
    NotificationsModule, // ✅ Tambahkan ini
  ],
  controllers: [ArticlesController],
  providers: [
    ArticlesService,
    CommentsService, // ✅ CommentsService butuh NotificationsService
  ],
  exports: [ArticlesService],
})
export class ArticlesModule {}