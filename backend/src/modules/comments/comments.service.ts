// backend/src/modules/comments/comments.service.ts
import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comments.dto';
import { UpdateCommentDto } from './dto/update-comments.dto';

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  async create(createCommentDto: CreateCommentDto, userId: string) {
    const { articleId, content, parentId } = createCommentDto;

    // ✅ Validasi: articleId wajib ada
    if (!articleId) {
      throw new BadRequestException('articleId is required');
    }

    // ✅ Validasi: content wajib ada
    if (!content || content.trim().length === 0) {
      throw new BadRequestException('Content cannot be empty');
    }

    // Cek apakah artikel ada
    const article = await this.prisma.article.findUnique({
      where: { id: articleId },
      select: { id: true, status: true },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    // Cek apakah artikel sudah dipublish
    if (article.status !== 'PUBLISHED') {
      throw new BadRequestException('Cannot comment on unpublished article');
    }

    // Jika parentId ada, cek apakah parent comment ada
    if (parentId) {
      const parent = await this.prisma.comment.findUnique({
        where: { id: parentId },
        select: { id: true, status: true, articleId: true },
      });

      if (!parent) {
        throw new NotFoundException('Parent comment not found');
      }

      // ✅ Validasi: parent comment harus di artikel yang sama
      if (parent.articleId !== articleId) {
        throw new BadRequestException('Cannot reply to comment from different article');
      }

      if (parent.status !== 'PUBLISHED') {
        throw new BadRequestException('Cannot reply to hidden or flagged comment');
      }
    }

    const comment = await this.prisma.comment.create({
      data: {
        content: content.trim(),
        articleId,
        authorId: userId,
        parentId,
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
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    return {
      success: true,
      message: 'Comment created successfully',
      data: comment,
    };
  }

  async findAll(query: any) {
    const {
      page = 1,
      limit = 10,
      status,
      search,
      articleId,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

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
        take,
      }),
    ]);

    const formattedComments = comments.map(comment => ({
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
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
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
          orderBy: {
            createdAt: 'asc',
          },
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
    });

    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (comment.authorId !== userId && user?.role !== 'ADMIN') {
      throw new ForbiddenException('You do not have permission to update this comment');
    }

    const updatedComment = await this.prisma.comment.update({
      where: { id },
      data: {
        content: updateCommentDto.content?.trim(),
        status: updateCommentDto.status,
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
    });

    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (comment.authorId !== userId && user?.role !== 'ADMIN') {
      throw new ForbiddenException('You do not have permission to delete this comment');
    }

    // Delete all replies first
    await this.prisma.comment.deleteMany({
      where: { parentId: id },
    });

    await this.prisma.comment.delete({
      where: { id },
    });

    return {
      success: true,
      message: 'Comment deleted successfully',
    };
  }

  async updateStatus(id: string, status: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
    });

    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }

    const validStatuses = ['PUBLISHED', 'HIDDEN', 'FLAGGED'];
    if (!validStatuses.includes(status)) {
      throw new BadRequestException(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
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
    // ✅ Validasi artikel ada
    const article = await this.prisma.article.findUnique({
      where: { id: articleId },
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
          where: {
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
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
        _count: {
          select: {
            likes: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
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
    console.log('Stats:', { total, published, flagged, hidden }); // ✅ Debug
    return {
      success: true,
      data: {
        total,
        published,
        flagged,
        hidden,
      },
    };
  }

  // ✅ NEW: Get comments stats by article
  async getCommentsStatsByArticle(articleId: string) {
    // Cek apakah artikel ada
    const article = await this.prisma.article.findUnique({
      where: { id: articleId },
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
      data: {
        total,
        published,
        flagged,
        hidden,
      },
    };
  }
}