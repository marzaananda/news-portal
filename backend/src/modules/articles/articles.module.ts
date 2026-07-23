// backend/src/modules/articles/articles.module.ts
import { Module } from '@nestjs/common';
import { ArticlesController } from './articles.controller';
import { ArticlesService } from './articles.service';
import { CommentsService } from '../comments/comments.service'; // ✅ Import CommentsService
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ArticlesController],
  providers: [ArticlesService, CommentsService], // ✅ Tambahkan CommentsService
  exports: [ArticlesService],
})
export class ArticlesModule {}