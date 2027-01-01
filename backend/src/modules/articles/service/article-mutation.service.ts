// backend/src/modules/articles/service/article-mutation.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { UpdateArticleDto } from '../dto/update-article.dto';
import { ArticleCrudService } from './article-crud.service';

const INCLUDE_FULL = {
  author: { select: { id: true, name: true, username: true, avatar: true } },
  category: true,
  tags: {
    include: { tag: { select: { id: true, name: true, slug: true } } },
  },
};

@Injectable()
export class ArticleMutationService {
  constructor(
    private prisma: PrismaService,
    private crudService: ArticleCrudService,
  ) {}

  private assertOwnership(authorId: string, userId: string, userRole: string) {
    if (userRole !== 'ADMIN' && authorId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to modify this article',
      );
    }
  }

  // ── Update ───────────────────────────────────────────────────────────────────
  async update(
    id: string,
    dto: UpdateArticleDto,
    userId: string,
    userRole: string,
  ) {
    const {
      tagIds,
      title,
      content,
      excerpt,
      categoryId,
      featuredImage,
      isFeatured,
      type,
    } = dto as any;

    const existing = await this.prisma.article.findUnique({
      where: { id },
      select: { id: true, authorId: true, title: true },
    });
    if (!existing) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }
    this.assertOwnership(existing.authorId, userId, userRole);

    // Explicit allowlist agar field sensitif (status, authorId, views) tidak pernah bisa disisipkan
    const data: any = {};
    if (title !== undefined) data.title = title;
    if (content !== undefined) data.content = content;
    if (excerpt !== undefined) data.excerpt = excerpt;
    if (categoryId !== undefined) data.categoryId = categoryId;
    if (featuredImage !== undefined) data.featuredImage = featuredImage;
    if (type !== undefined) data.type = type;
    if (isFeatured !== undefined && userRole === 'ADMIN') {
      data.isFeatured = Boolean(isFeatured);
    }

    if (title && title !== existing.title) {
      data.slug = await this.crudService.generateSlug(title, id);
    }

    const article = await this.prisma.$transaction(async (tx) => {
      if (Array.isArray(tagIds)) {
        await tx.articleTag.deleteMany({ where: { articleId: id } });
        if (tagIds.length) {
          data.tags = { create: this.crudService.buildTags(tagIds) };
        }
      }
      return tx.article.update({
        where: { id },
        data,
        include: INCLUDE_FULL,
      });
    });

    return {
      success: true,
      message: 'Article updated successfully',
      data: this.crudService.formatArticleResponse(article),
    };
  }

  // ── Publish ──────────────────────────────────────────────────────────────────
  async publish(id: string, userId: string, userRole: string) {
    const article = await this.prisma.article.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    });
    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }
    this.assertOwnership(article.authorId, userId, userRole);

    const updated = await this.prisma.article.update({
      where: { id },
      data: { status: 'PUBLISHED', publishedAt: new Date() },
      include: INCLUDE_FULL,
    });
    return {
      success: true,
      message: 'Article published successfully',
      data: this.crudService.formatArticleResponse(updated),
    };
  }

  // ── Archive ──────────────────────────────────────────────────────────────────
  async archive(id: string, userId: string, userRole: string) {
    const article = await this.prisma.article.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    });
    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }
    this.assertOwnership(article.authorId, userId, userRole);

    await this.prisma.article.update({
      where: { id },
      data: { status: 'ARCHIVED' },
    });
    return { success: true, message: 'Article archived successfully' };
  }
}