// backend/src/modules/articles/services/article-crud.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateArticleDto } from '../dto/create-article.dto';
import { ArticleQueryDto } from '../dto/article-query.dto';
import { slugify } from '../../../common/utils/slugify.util';
import { Prisma } from '@prisma/client';

const AUTHOR_SELECT   = { id: true, name: true, email: true, avatar: true };
const CATEGORY_SELECT = { id: true, name: true, slug: true };
const TAG_SELECT      = { id: true, name: true, slug: true };
const TAG_INCLUDE     = { include: { tag: { select: TAG_SELECT } } };

@Injectable()
export class ArticleCrudService {
  constructor(private prisma: PrismaService) {}

  // ── Shared helpers ───────────────────────────────────────────────────────────
  formatArticleResponse(article: any) {
    if (!article) return null;
    const { tags, ...rest } = article;
    return { ...rest, tags: tags ? tags.map((t: any) => t.tag || t) : [] };
  }

  private shuffleArray(array: any[]): any[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  private async generateUniqueSlug(title: string, excludeId?: string): Promise<string> {
    const base = slugify(title);
    let slug = base;
    let counter = 1;
    while (
      await this.prisma.article.findUnique({
        where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
      })
    ) {
      slug = `${base}-${counter++}`;
    }
    return slug;
  }

  private buildTagsCreate(tagIds: string[]) {
    return tagIds.map(tagId => ({ tag: { connect: { id: tagId } } }));
  }

  // ── Create ───────────────────────────────────────────────────────────────────
  async create(dto: CreateArticleDto, authorId: string) {
    const { tagIds, ...articleData } = dto;
    const slug = await this.generateUniqueSlug(articleData.title);

    const data: any = { ...articleData, slug, authorId, status: 'DRAFT' };
    if (tagIds?.length) data.tags = { create: this.buildTagsCreate(tagIds) };

    const article = await this.prisma.article.create({
      data,
      include: {
        author:   { select: AUTHOR_SELECT },
        category: { select: CATEGORY_SELECT },
        tags:     TAG_INCLUDE,
      },
    });

    return { success: true, message: 'Article created successfully', data: this.formatArticleResponse(article) };
  }

  // ── Find All ─────────────────────────────────────────────────────────────────
  async findAll(query: ArticleQueryDto) {
    // Normalise comma-separated query params
    if (query.tagIds && typeof query.tagIds === 'string')
      query.tagIds = (query.tagIds as string).split(',').map(s => s.trim());
    if (query.categoryIds && typeof query.categoryIds === 'string')
      query.categoryIds = (query.categoryIds as string).split(',').map(s => s.trim());

    const {
      page = 1, limit = 10, search, categoryId, categoryIds,
      tagId, tagIds, authorId, status, startDate, endDate,
      isFeatured, sortBy, sortOrder, minViews,
      type // ✅ SUDAH ADA
    } = query;

    const skip  = (page - 1) * limit;
    
    // ✅ KIRIM type ke buildWhere
    const where = this.buildWhere({ 
      search, categoryId, categoryIds, tagId, tagIds, 
      authorId, status, startDate, endDate, isFeatured, minViews,
      type // ✅ TAMBAHKAN INI
    });

    const include = {
      author:   { select: { id: true, name: true, avatar: true } },
      category: { select: CATEGORY_SELECT },
      tags:     TAG_INCLUDE,
    };

    let articles: any[];
    let total: number;

    if (sortBy === 'random') {
      articles = this.shuffleArray(await this.prisma.article.findMany({ where, include }));
      total    = articles.length;
      articles = articles.slice(skip, skip + limit);
    } else {
      const order = (sortOrder === 'asc' || sortOrder === 'desc' ? sortOrder : 'desc') as Prisma.SortOrder;
      const orderBy: Prisma.ArticleOrderByWithRelationInput =
        sortBy && sortBy !== 'random' ? { [sortBy]: order } : { createdAt: 'desc' };
      [articles, total] = await Promise.all([
        this.prisma.article.findMany({ where, skip, take: limit, orderBy, include }),
        this.prisma.article.count({ where }),
      ]);
    }

    const pages = Math.ceil(total / limit);
    return {
      success: true,
      data: articles.map(a => this.formatArticleResponse(a)),
      meta: { page, limit, total, pages, hasNext: page < pages, hasPrevious: page > 1 },
    };
  }

  // ── buildWhere ──────────────────────────────────────────────────────────────
  private buildWhere(filters: any) {
    const where: any = {};
    const { 
      search, categoryId, categoryIds, tagId, tagIds, 
      authorId, status, startDate, endDate, isFeatured, minViews,
      type // ✅ TAMBAHKAN INI
    } = filters;

    if (status)                           where.status     = status;
    if (categoryId)                       where.categoryId = categoryId;
    if (categoryIds?.length)              where.categoryId = { in: categoryIds };
    if (tagId)                            where.tags       = { some: { tagId } };
    if (tagIds?.length)                   where.tags       = { some: { tagId: { in: tagIds } } };
    if (authorId)                         where.authorId   = authorId;
    if (minViews !== undefined)           where.views      = { gte: minViews };
    if (isFeatured !== undefined && isFeatured !== null)
      where.isFeatured = String(isFeatured).toLowerCase() === 'true' || String(isFeatured) === '1';
    
    // ✅ TAMBAHKAN INI - Filter by type
    if (type) where.type = type;

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        const d = new Date(startDate);
        if (startDate.match(/^\d{4}-\d{2}-\d{2}$/)) d.setHours(0, 0, 0, 0);
        where.createdAt.gte = d;
      }
      if (endDate) {
        const d = new Date(endDate);
        if (endDate.match(/^\d{4}-\d{2}-\d{2}$/)) d.setHours(23, 59, 59, 999);
        where.createdAt.lte = d;
      }
    }

    if (search?.trim()) {
      where.OR = [
        { title:   { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
      ];
    }

    return where;
  }

  // ── Find One ─────────────────────────────────────────────────────────────────
  async findOne(id: string) {
    const article = await this.prisma.article.findUnique({
      where: { id },
      include: {
        author:   { select: { ...AUTHOR_SELECT } },
        category: { select: { ...CATEGORY_SELECT, description: true } },
        tags:     TAG_INCLUDE,
        seo:      true,
      },
    });
    if (!article) throw new NotFoundException(`Article with ID ${id} not found`);
    if (article.status === 'PUBLISHED')
      await this.prisma.article.update({ where: { id }, data: { views: { increment: 1 } } });

    return { success: true, data: this.formatArticleResponse(article) };
  }

  // ── Find By Slug ─────────────────────────────────────────────────────────────
  async findBySlug(slug: string) {
    const article = await this.prisma.article.findUnique({
      where: { slug },
      include: {
        author:   { select: { id: true, name: true, avatar: true } },
        category: { select: CATEGORY_SELECT },
        tags:     TAG_INCLUDE,
        seo:      true,
      },
    });
    if (!article) throw new NotFoundException(`Article with slug ${slug} not found`);
    if (article.status === 'PUBLISHED')
      await this.prisma.article.update({ where: { id: article.id }, data: { views: { increment: 1 } } });

    return { success: true, data: this.formatArticleResponse(article) };
  }

  // ── Remove ───────────────────────────────────────────────────────────────────
  async remove(id: string) {
    const article = await this.prisma.article.findUnique({
      where: { id },
      include: { tags: true, seo: true }
    });
    
    if (!article) throw new NotFoundException(`Article with ID ${id} not found`);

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
          throw new BadRequestException('Cannot delete article because it has related records');
        }
      }
      throw error;
    }
  }

  // ── Exposed slug & tag helpers ──────────────────────────────────────────────
  generateSlug = this.generateUniqueSlug.bind(this);
  buildTags    = this.buildTagsCreate.bind(this);
}