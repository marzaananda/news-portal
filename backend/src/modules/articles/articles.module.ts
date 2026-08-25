// backend/src/modules/articles/articles.module.ts
import { Module } from '@nestjs/common';
import { ArticlesController } from './articles.controller';
import { ArticlesService } from './articles.service';
import { CommentsService } from '../comments/comments.service'; // ✅ Import CommentsService
import { PrismaModule } from '../../prisma/prisma.module';
import { NotificationsModule } from '../notification/notifications.module'; // ✅ Import NotificationsModule
import { ArticleCrudService } from './service/article-crud.service';
import { ArticleMutationService } from './service/article-mutation.service';
import { ArticleQueryService } from './service/article-query.service';

@Module({
  imports: [
    PrismaModule,
    NotificationsModule, // ✅ Tambahkan ini
  ],
  controllers: [ArticlesController],
  providers: [
    ArticleCrudService,
    ArticleMutationService,
    ArticleQueryService,
    ArticlesService,
    CommentsService, // ✅ CommentsService butuh NotificationsService
  ],
  exports: [ArticlesService],
})
export class ArticlesModule { }