// src/modules/articles/services/article-query.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { ArticleQueryDto } from '../dto/article-query.dto';
import { ArticleCrudService } from './article-crud.service';

@Injectable()
export class ArticleQueryService {
  constructor(
    private prisma: PrismaService,
    private crudService: ArticleCrudService,
  ) {}

  // ── My Articles ──────────────────────────────────────────────────────────────
  async getMyArticles(userId: string, query: ArticleQueryDto) {
    const { page = 1, limit = 10, status } = query;
    const skip  = (page - 1) * limit;
    const where: any = { authorId: userId, ...(status && { status }) };

    const [articles, total] = await Promise.all([
      this.prisma.article.findMany({
        where, skip, take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          tags:     { include: { tag: { select: { id: true, name: true } } } },
        },
      }),
      this.prisma.article.count({ where }),
    ]);

    return {
      success: true,
      data: articles.map(a => ({ ...a, tags: a.tags.map((t: any) => t.tag) })),
      meta: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  // ── Related Articles ─────────────────────────────────────────────────────────
  async getRelatedArticles(articleId: string, limit = 5) {
    const article = await this.prisma.article.findUnique({
      where: { id: articleId },
      include: { tags: { select: { tagId: true } }, category: { select: { id: true } } },
    });
    if (!article) throw new NotFoundException('Article not found');

    const tagIds     = article.tags.map(t => t.tagId);
    const categoryId = article.category.id;

    const related = await this.prisma.article.findMany({
      where: {
        id:     { not: articleId },
        status: 'PUBLISHED',
        OR:     [{ categoryId }, { tags: { some: { tagId: { in: tagIds } } } }],
      },
      take: limit,
      include: {
        author:   { select: { id: true, name: true, avatar: true } },
        category: { select: { id: true, name: true, slug: true } },
        tags:     { include: { tag: { select: { id: true, name: true, slug: true } } } },
      },
      orderBy: { views: 'desc' },
    });

    return { success: true, data: related.map(a => this.crudService.formatArticleResponse(a)) };
  }

  // ── By Author ────────────────────────────────────────────────────────────────
  async getArticlesByAuthor(authorId: string, query: ArticleQueryDto) {
    return this.crudService.findAll({ ...query, authorId });
  }

  // ── Archive ──────────────────────────────────────────────────────────────────
  async getArchive() {
    const articles = await this.prisma.article.findMany({
      where:   { status: 'PUBLISHED' },
      select:  { publishedAt: true },
      orderBy: { publishedAt: 'desc' },
    });

    const archive: Record<string, { year: number; month: number; count: number }> = {};
    articles.forEach(({ publishedAt }) => {
      if (!publishedAt) return;
      const d     = new Date(publishedAt);
      const key   = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      archive[key] ??= { year: d.getFullYear(), month: d.getMonth() + 1, count: 0 };
      archive[key].count++;
    });

    return { success: true, data: Object.values(archive) };
  }
}