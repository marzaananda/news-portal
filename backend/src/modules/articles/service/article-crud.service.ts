// backend/src/modules/articles/service/article-crud.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateArticleDto } from '../dto/create-article.dto';
import { ArticleQueryDto } from '../dto/article-query.dto';
import { slugify } from '../../../common/utils/slugify.util';
import { Prisma } from '@prisma/client';

const AUTHOR_SELECT = { id: true, name: true, username: true, avatar: true };
const CATEGORY_SELECT = { id: true, name: true, slug: true };
const TAG_SELECT = { id: true, name: true, slug: true };
const TAG_INCLUDE = { include: { tag: { select: TAG_SELECT } } };

const ALLOWED_SORT_FIELDS = new Set([
  'createdAt',
  'updatedAt',
  'publishedAt',
  'views',
  'title',
]);

@Injectable()
export class ArticleCrudService {
  constructor(private prisma: PrismaService) {}

  // ── Shared helpers ───────────────────────────────────────────────────────────
  formatArticleResponse(article: any) {
    if (!article) return null;
    const { tags, ...rest } = article;
    return { ...rest, tags: tags ? tags.map((t: any) => t.tag || t) : [] };
  }

  private shuffleArray<T>(array: T[]): T[] {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  private async generateUniqueSlug(
    title: string,
    excludeId?: string,
  ): Promise<string> {
    const base = slugify(title) || 'article';
    let slug = base;
    let counter = 1;
    while (
      await this.prisma.article.findFirst({
        where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
        select: { id: true },
      })
    ) {
      slug = `${base}-${counter++}`;
      if (counter > 50) {
        slug = `${base}-${Date.now()}`;
        break;
      }
    }
    return slug;
  }

  private buildTagsCreate(tagIds: string[]) {
    const uniqueTagIds = Array.from(new Set(tagIds));
    return uniqueTagIds.map((tagId) => ({ tag: { connect: { id: tagId } } }));
  }

  // ── Create ───────────────────────────────────────────────────────────────────
  async create(dto: CreateArticleDto, authorId: string, userRole = 'EDITOR') {
    const { tagIds, ...articleData } = dto as any;
    const slug = await this.generateUniqueSlug(articleData.title);

    // Explicit allowlist field agar kebal mass assignment
    const data: any = {
      title: articleData.title,
      content: articleData.content,
      excerpt: articleData.excerpt,
      categoryId: articleData.categoryId,
      featuredImage: articleData.featuredImage,
      type: articleData.type,
      isFeatured:
        userRole === 'ADMIN' ? Boolean(articleData.isFeatured) : false,
      slug,
      authorId,
      status: 'DRAFT',
    };

    if (tagIds?.length) data.tags = { create: this.buildTagsCreate(tagIds) };

    const article = await this.prisma.article.create({
      data,
      include: {
        author: { select: AUTHOR_SELECT },
        category: { select: CATEGORY_SELECT },
        tags: TAG_INCLUDE,
      },
    });

    return {
      success: true,
      message: 'Article created successfully',
      data: this.formatArticleResponse(article),
    };
  }

  // ── Find All ─────────────────────────────────────────────────────────────────
  async findAll(query: ArticleQueryDto) {
    if (query.tagIds && typeof query.tagIds === 'string')
      query.tagIds = (query.tagIds as string).split(',').map((s) => s.trim());
    if (query.categoryIds && typeof query.categoryIds === 'string')
      query.categoryIds = (query.categoryIds as string)
        .split(',')
        .map((s) => s.trim());

    const {
      page = 1,
      limit = 10,
      search,
      categoryId,
      categoryIds,
      tagId,
      tagIds,
      authorId,
      status,
      startDate,
      endDate,
      isFeatured,
      sortBy,
      sortOrder,
      minViews,
      type,
    } = query;

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
    const skip = (safePage - 1) * safeLimit;

    const where = this.buildWhere({
      search,
      categoryId,
      categoryIds,
      tagId,
      tagIds,
      authorId,
      status,
      startDate,
      endDate,
      isFeatured,
      minViews,
      type,
    });

    const include = {
      author: { select: AUTHOR_SELECT },
      category: { select: CATEGORY_SELECT },
      tags: TAG_INCLUDE,
    };

    let articles: any[];
    let total: number;

    if (sortBy === 'random') {
      // Hanya ambil ID (maks 500) agar tidak membebani RAM server
      const idRows = await this.prisma.article.findMany({
        where,
        select: { id: true },
        orderBy: { createdAt: 'desc' },
        take: 500,
      });
      total = idRows.length;
      const shuffledIds = this.shuffleArray(idRows.map((r) => r.id));
      const pageIds = shuffledIds.slice(skip, skip + safeLimit);

      if (pageIds.length > 0) {
        const fetched = await this.prisma.article.findMany({
          where: { id: { in: pageIds } },
          include,
        });
        const map = new Map(fetched.map((a) => [a.id, a]));
        articles = pageIds.map((id) => map.get(id)).filter(Boolean);
      } else {
        articles = [];
      }
    } else {
      const order: Prisma.SortOrder = sortOrder === 'asc' ? 'asc' : 'desc';
      const safeSortBy =
        sortBy && ALLOWED_SORT_FIELDS.has(sortBy) ? sortBy : 'createdAt';
      const orderBy: Prisma.ArticleOrderByWithRelationInput = {
        [safeSortBy]: order,
      };

      [articles, total] = await Promise.all([
        this.prisma.article.findMany({
          where,
          skip,
          take: safeLimit,
          orderBy,
          include,
        }),
        this.prisma.article.count({ where }),
      ]);
    }

    const pages = Math.ceil(total / safeLimit);
    return {
      success: true,
      data: articles.map((a) => this.formatArticleResponse(a)),
      meta: {
        page: safePage,
        limit: safeLimit,
        total,
        pages,
        hasNext: safePage < pages,
        hasPrevious: safePage > 1,
      },
    };
  }

  // ── buildWhere ───────────────────────────────────────────────────────────────
  private buildWhere(filters: any) {
    const where: any = {};
    const {
      search,
      categoryId,
      categoryIds,
      tagId,
      tagIds,
      authorId,
      status,
      startDate,
      endDate,
      isFeatured,
      minViews,
      type,
    } = filters;

    if (status) where.status = status;
    if (categoryId) where.categoryId = categoryId;
    if (categoryIds?.length) where.categoryId = { in: categoryIds };
    if (tagId) where.tags = { some: { tagId } };
    if (tagIds?.length) where.tags = { some: { tagId: { in: tagIds } } };
    if (authorId) where.authorId = authorId;
    if (minViews !== undefined) where.views = { gte: minViews };
    if (isFeatured !== undefined && isFeatured !== null) {
      where.isFeatured =
        String(isFeatured).toLowerCase() === 'true' ||
        String(isFeatured) === '1';
    }
    if (type) where.type = type;

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        const d = new Date(startDate);
        if (!Number.isNaN(d.getTime())) {
          if (String(startDate).match(/^\d{4}-\d{2}-\d{2}$/))
            d.setHours(0, 0, 0, 0);
          where.createdAt.gte = d;
        }
      }
      if (endDate) {
        const d = new Date(endDate);
        if (!Number.isNaN(d.getTime())) {
          if (String(endDate).match(/^\d{4}-\d{2}-\d{2}$/))
            d.setHours(23, 59, 59, 999);
          where.createdAt.lte = d;
        }
      }
    }

    if (search?.trim()) {
      where.OR = [
        { title: { contains: search.trim(), mode: 'insensitive' } },
        { content: { contains: search.trim(), mode: 'insensitive' } },
        { excerpt: { contains: search.trim(), mode: 'insensitive' } },
      ];
    }

    return where;
  }

  // ── Find One (Admin/Editor) ──────────────────────────────────────────────────
  async findOne(id: string, userId: string, userRole: string) {
    const article = await this.prisma.article.findUnique({
      where: { id },
      include: {
        author: { select: AUTHOR_SELECT },
        category: { select: { ...CATEGORY_SELECT, description: true } },
        tags: TAG_INCLUDE,
        seo: true,
      },
    });
    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }
    if (userRole !== 'ADMIN' && article.authorId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to access this article',
      );
    }

    return { success: true, data: this.formatArticleResponse(article) };
  }

  // ── Find By Slug (Public — PUBLISHED only) ───────────────────────────────────
  async findBySlug(slug: string) {
    const article = await this.prisma.article.findUnique({
      where: { slug },
      include: {
        author: { select: AUTHOR_SELECT },
        category: { select: CATEGORY_SELECT },
        tags: TAG_INCLUDE,
        seo: true,
      },
    });

    // Jangan bocorkan artikel DRAFT/ARCHIVED ke publik
    if (!article || article.status !== 'PUBLISHED') {
      throw new NotFoundException(`Article with slug ${slug} not found`);
    }

    await this.prisma.article.update({
      where: { id: article.id },
      data: { views: { increment: 1 } },
    });

    return { success: true, data: this.formatArticleResponse(article) };
  }

  // ── Remove ───────────────────────────────────────────────────────────────────
  async remove(id: string) {
    const article = await this.prisma.article.findUnique({
      where: { id },
      include: { tags: true, seo: true },
    });

    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    try {
      await this.prisma.$transaction(async (tx) => {
        if (article.tags.length) {
          await tx.articleTag.deleteMany({ where: { articleId: id } });
        }
        if (article.seo) {
          await tx.seoMeta.delete({ where: { articleId: id } });
        }
        await tx.article.delete({ where: { id } });
      });

      return { success: true, message: 'Article deleted successfully' };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException('Article not found');
        }
        if (error.code === 'P2003') {
          throw new BadRequestException(
            'Cannot delete article because it has related records',
          );
        }
      }
      throw error;
    }
  }

  generateSlug = this.generateUniqueSlug.bind(this);
  buildTags = this.buildTagsCreate.bind(this);
}