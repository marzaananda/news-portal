// src/modules/articles/services/article-mutation.service.ts
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { UpdateArticleDto } from '../dto/update-article.dto';
import { ArticleCrudService } from './article-crud.service';

const INCLUDE_FULL = {
  author:   { select: { id: true, name: true, email: true, avatar: true } },
  category: true,
  tags:     { include: { tag: { select: { id: true, name: true, slug: true } } } },
};

@Injectable()
export class ArticleMutationService {
  constructor(
    private prisma: PrismaService,
    private crudService: ArticleCrudService,
  ) {}

  // ── Update ───────────────────────────────────────────────────────────────────
  async update(id: string, dto: UpdateArticleDto, userId: string, userRole: string) {
    const { tagIds, ...articleData } = dto;

    const existing = await this.prisma.article.findUnique({ where: { id }, include: { tags: true } });
    if (!existing) throw new NotFoundException(`Article with ID ${id} not found`);
    if (userRole === 'EDITOR' && existing.authorId !== userId)
      throw new ForbiddenException('You can only update your own articles');

    const data: any = { ...articleData };

    if (articleData.title && articleData.title !== existing.title)
      data.slug = await this.crudService.generateSlug(articleData.title, id);

    if (tagIds) {
      await this.prisma.articleTag.deleteMany({ where: { articleId: id } });
      if (tagIds.length) data.tags = { create: this.crudService.buildTags(tagIds) };
    }

    const article = await this.prisma.article.update({ where: { id }, data, include: INCLUDE_FULL });
    return { success: true, message: 'Article updated successfully', data: this.crudService.formatArticleResponse(article) };
  }

  // ── Publish ──────────────────────────────────────────────────────────────────
  async publish(id: string, userId: string, userRole: string) {
    const article = await this.prisma.article.findUnique({ where: { id } });
    if (!article) throw new NotFoundException(`Article with ID ${id} not found`);
    if (userRole === 'EDITOR' && article.authorId !== userId)
      throw new ForbiddenException('You can only publish your own articles');

    const updated = await this.prisma.article.update({
      where: { id },
      data:  { status: 'PUBLISHED', publishedAt: new Date() },
      include: INCLUDE_FULL,
    });
    return { success: true, message: 'Article published successfully', data: this.crudService.formatArticleResponse(updated) };
  }

  // ── Archive ──────────────────────────────────────────────────────────────────
  async archive(id: string, userId: string, userRole: string) {
    const article = await this.prisma.article.findUnique({ where: { id } });
    if (!article) throw new NotFoundException(`Article with ID ${id} not found`);
    if (userRole === 'EDITOR' && article.authorId !== userId)
      throw new ForbiddenException('You can only archive your own articles');

    await this.prisma.article.update({ where: { id }, data: { status: 'ARCHIVED' } });
    return { success: true, message: 'Article archived successfully' };
  }
}