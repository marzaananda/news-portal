// backend/src/modules/comments/comments.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comments.dto';
import { UpdateCommentDto } from './dto/update-comments.dto';
import { CommentQueryDto } from './dto/comment-query.dto';
import { NotificationPriority, NotificationType } from '@prisma/client';
import { NotificationsService } from '../notification/notifications.service';

const MAX_MENTIONS_PER_COMMENT = 5;

@Injectable()
export class CommentsService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  async create(createCommentDto: CreateCommentDto, userId: string) {
    const { articleId, content, parentId } = createCommentDto;
    const trimmedContent = content?.trim();

    if (!articleId) {
      throw new BadRequestException('articleId is required');
    }

    if (!trimmedContent || trimmedContent.length < 2) {
      throw new BadRequestException('Content must be at least 2 characters');
    }

    const article = await this.prisma.article.findUnique({
      where: { id: articleId },
      select: { id: true, status: true, authorId: true, title: true },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    if (article.status !== 'PUBLISHED') {
      throw new BadRequestException('Cannot comment on unpublished article');
    }

    // Validasi parent SEBELUM membuat komentar (cegah reply lintas artikel / ke komentar HIDDEN)
    let parentComment: {
      id: string;
      status: string;
      articleId: string;
      authorId: string;
    } | null = null;

    if (parentId) {
      parentComment = await this.prisma.comment.findUnique({
        where: { id: parentId },
        select: { id: true, status: true, articleId: true, authorId: true },
      });

      if (!parentComment) {
        throw new NotFoundException('Parent comment not found');
      }
      if (parentComment.articleId !== articleId) {
        throw new BadRequestException(
          'Parent comment does not belong to this article',
        );
      }
      if (parentComment.status !== 'PUBLISHED') {
        throw new BadRequestException('Cannot reply to an unavailable comment');
      }
    }

    const comment = await this.prisma.comment.create({
      data: {
        content: trimmedContent,
        articleId,
        authorId: userId,
        parentId: parentComment ? parentComment.id : null,
        status: 'PUBLISHED',
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
        replies: {
          where: { status: 'PUBLISHED' },
          include: {
            author: {
              select: {
                id: true,
                name: true,
                username: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    const commenter = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, username: true },
    });
    const actorName = commenter?.name || commenter?.username || 'Someone';
    const preview = `${trimmedContent.substring(0, 100)}${trimmedContent.length > 100 ? '...' : ''}`;

    // Notifikasi reply ke pemilik parent comment
    if (parentComment && parentComment.authorId !== userId) {
      await this.notificationsService.create({
        type: NotificationType.COMMENT_REPLY,
        title: 'New Reply to Your Comment 💬',
        message: `${actorName} replied to your comment: "${preview}"`,
        userId: parentComment.authorId,
        actorId: userId,
        priority: NotificationPriority.MEDIUM,
        link: `/articles/${articleId}#comment-${parentComment.id}`,
        metadata: {
          commentId: parentComment.id,
          articleId,
          content: trimmedContent.substring(0, 500),
          replyId: comment.id,
        },
      });
    }

    // Notifikasi komentar baru ke penulis artikel
    if (!parentComment && article.authorId !== userId) {
      await this.notificationsService.create({
        type: NotificationType.ARTICLE_COMMENT,
        title: 'New Comment on Your Article 💬',
        message: `${actorName} commented on "${article.title}": "${preview}"`,
        userId: article.authorId,
        actorId: userId,
        priority: NotificationPriority.MEDIUM,
        link: `/articles/${articleId}#comment-${comment.id}`,
        metadata: {
          articleId,
          articleTitle: article.title,
          commentId: comment.id,
          content: trimmedContent.substring(0, 500),
        },
      });
    }

    // Deduplikasi & batasi mention (1 query findMany, bukan N+1 loop)
    const mentions = this.extractMentions(trimmedContent);
    if (mentions.length > 0) {
      const mentionedUsers = await this.prisma.user.findMany({
        where: {
          username: { in: mentions },
          id: { not: userId },
        },
        select: { id: true },
      });

      await Promise.all(
        mentionedUsers.map((mentionedUser) =>
          this.notificationsService.create({
            type: NotificationType.MENTION,
            title: 'You Were Mentioned 📝',
            message: `${actorName} mentioned you in a comment: "${preview}"`,
            userId: mentionedUser.id,
            actorId: userId,
            priority: NotificationPriority.MEDIUM,
            link: `/articles/${articleId}#comment-${comment.id}`,
            metadata: {
              commentId: comment.id,
              articleId,
              content: trimmedContent.substring(0, 500),
            },
          }),
        ),
      );
    }

    return {
      success: true,
      message: 'Comment created successfully',
      data: comment,
    };
  }

  private extractMentions(text: string): string[] {
    const regex = /@(\w+)/g;
    const matches = text.match(regex);
    if (!matches) return [];
    const unique = Array.from(
      new Set(matches.map((m) => m.substring(1).toLowerCase())),
    );
    return unique.slice(0, MAX_MENTIONS_PER_COMMENT);
  }

  async findAll(query: CommentQueryDto) {
    const {
      page = 1,
      limit = 10,
      status,
      search,
      articleId,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
    const skip = (safePage - 1) * safeLimit;

    const where: any = {};

    if (status && status !== 'all') {
      where.status = status;
    }

    if (articleId) {
      where.articleId = articleId;
    }

    if (search) {
      where.content = {
        contains: search,
        mode: 'insensitive',
      };
    }

    const [total, comments] = await Promise.all([
      this.prisma.comment.count({ where }),
      this.prisma.comment.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              username: true,
              avatar: true,
            },
          },
          article: {
            select: {
              id: true,
              title: true,
              slug: true,
            },
          },
          _count: {
            select: {
              replies: true,
              likes: true,
            },
          },
        },
        orderBy: {
          [sortBy]: sortOrder,
        },
        skip,
        take: safeLimit,
      }),
    ]);

    const formattedComments = comments.map((comment) => ({
      id: comment.id,
      content: comment.content,
      status: comment.status,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
      author: comment.author,
      article: comment.article,
      replyCount: comment._count.replies,
      likeCount: comment._count.likes,
    }));

    return {
      success: true,
      data: formattedComments,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async findOne(id: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
        article: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
        replies: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                username: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        _count: {
          select: {
            replies: true,
            likes: true,
          },
        },
      },
    });

    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }

    return {
      success: true,
      data: comment,
    };
  }

  async update(id: string, updateCommentDto: UpdateCommentDto, userId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      select: { id: true, authorId: true, status: true },
    });

    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    const isAdmin = user?.role === 'ADMIN';

    if (comment.authorId !== userId && !isAdmin) {
      throw new ForbiddenException(
        'You do not have permission to update this comment',
      );
    }

    // Komentar yang sudah disembunyikan/ditandai Admin tidak boleh diedit ulang oleh user biasa
    if (!isAdmin && comment.status !== 'PUBLISHED') {
      throw new ForbiddenException('Moderated comments cannot be edited');
    }

    const trimmedContent = updateCommentDto.content?.trim();
    if (!trimmedContent || trimmedContent.length < 2) {
      throw new BadRequestException('Content must be at least 2 characters');
    }

    const updatedComment = await this.prisma.comment.update({
      where: { id },
      data: {
        content: trimmedContent,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
        article: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
      },
    });

    return {
      success: true,
      message: 'Comment updated successfully',
      data: updatedComment,
    };
  }

  async remove(id: string, userId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    });

    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (comment.authorId !== userId && user?.role !== 'ADMIN') {
      throw new ForbiddenException(
        'You do not have permission to delete this comment',
      );
    }

    await this.prisma.$transaction([
      this.prisma.comment.deleteMany({ where: { parentId: id } }),
      this.prisma.comment.delete({ where: { id } }),
    ]);

    return {
      success: true,
      message: 'Comment deleted successfully',
    };
  }

  async updateStatus(
    id: string,
    status: 'PUBLISHED' | 'HIDDEN' | 'FLAGGED',
  ) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }

    const updatedComment = await this.prisma.comment.update({
      where: { id },
      data: { status },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
        article: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
      },
    });

    return {
      success: true,
      message: `Comment ${status.toLowerCase()} successfully`,
      data: updatedComment,
    };
  }

  async getCommentsByArticle(articleId: string) {
    const article = await this.prisma.article.findFirst({
      where: { id: articleId, status: 'PUBLISHED' },
      select: { id: true },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const comments = await this.prisma.comment.findMany({
      where: {
        articleId,
        parentId: null,
        status: 'PUBLISHED',
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
        replies: {
          where: { status: 'PUBLISHED' },
          include: {
            author: {
              select: {
                id: true,
                name: true,
                username: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        _count: {
          select: { likes: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      success: true,
      data: comments,
    };
  }

  async getCommentsStats() {
    const [total, published, flagged, hidden] = await Promise.all([
      this.prisma.comment.count(),
      this.prisma.comment.count({ where: { status: 'PUBLISHED' } }),
      this.prisma.comment.count({ where: { status: 'FLAGGED' } }),
      this.prisma.comment.count({ where: { status: 'HIDDEN' } }),
    ]);

    return {
      success: true,
      data: { total, published, flagged, hidden },
    };
  }

  async getCommentsStatsByArticle(articleId: string) {
    const article = await this.prisma.article.findFirst({
      where: { id: articleId, status: 'PUBLISHED' },
      select: { id: true },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const [total, published, flagged, hidden] = await Promise.all([
      this.prisma.comment.count({ where: { articleId } }),
      this.prisma.comment.count({ where: { articleId, status: 'PUBLISHED' } }),
      this.prisma.comment.count({ where: { articleId, status: 'FLAGGED' } }),
      this.prisma.comment.count({ where: { articleId, status: 'HIDDEN' } }),
    ]);

    return {
      success: true,
      data: { total, published, flagged, hidden },
    };
  }
}