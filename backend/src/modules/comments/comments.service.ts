// src/modules/comments/comments.service.ts
import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateCommentDto } from './dto/update-comments.dto';
import { CreateCommentDto } from './dto/create-comments.dto';

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) { }

  // Buat komentar baru
  async create(articleId: string, userId: string, createCommentDto: CreateCommentDto) {
    const { content, parentId } = createCommentDto;

    // Cek apakah artikel ada
    const article = await this.prisma.article.findUnique({
      where: { id: articleId }
    });

    if (!article) {
      throw new NotFoundException(`Article with ID ${articleId} not found`);
    }

    // Jika parentId ada, cek apakah komentar induk ada
    if (parentId) {
      const parentComment = await this.prisma.comment.findUnique({
        where: { id: parentId }
      });

      if (!parentComment) {
        throw new NotFoundException(`Parent comment with ID ${parentId} not found`);
      }
    }

    const comment = await this.prisma.comment.create({
      data: {
        content,
        articleId,
        userId,
        parentId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    });

    return {
      success: true,
      message: 'Comment added successfully',
      data: comment
    };
  }

  // Ambil semua komentar untuk artikel tertentu
  async findByArticle(articleId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    // Cek apakah artikel ada
    const article = await this.prisma.article.findUnique({
      where: { id: articleId }
    });

    if (!article) {
      throw new NotFoundException(`Article with ID ${articleId} not found`);
    }

    // Ambil komentar utama (parent = null)
    const [comments, total] = await Promise.all([
      this.prisma.comment.findMany({
        where: {
          articleId,
          parentId: null, // Hanya komentar utama
          isApproved: true
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatar: true
            }
          },
          replies: {
            where: { isApproved: true },
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  avatar: true
                }
              }
            },
            orderBy: { createdAt: 'asc' },
            take: 10 // Batas reply
          }
        }
      }),
      this.prisma.comment.count({
        where: {
          articleId,
          parentId: null
        }
      })
    ]);

    return {
      success: true,
      data: comments,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  // Ambil komentar by ID
  async findOne(id: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        replies: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true
              }
            }
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }

    return {
      success: true,
      data: comment
    };
  }

  // Update komentar
  async update(id: string, userId: string, userRole: string, updateCommentDto: UpdateCommentDto) {
    console.log('=== UPDATE COMMENT ===');
    console.log('Input:', { id, userId, userRole, updateCommentDto });

    try {
      // Cek apakah komentar ada
      const comment = await this.prisma.comment.findUnique({
        where: { id }
      });

      console.log('Comment found:', comment);

      if (!comment) {
        throw new NotFoundException(`Comment with ID ${id} not found`);
      }

      // Cek authorization
      if (userRole === 'USER' && comment.userId !== userId) {
        throw new ForbiddenException('You can only update your own comments');
      }

      // Update dengan try-catch terpisah
      try {
        const updatedComment = await this.prisma.comment.update({
          where: { id },
          data: {
            content: updateCommentDto.content
          }
        });

        console.log('Update success:', updatedComment);

        return {
          success: true,
          message: 'Comment updated successfully',
          data: updatedComment
        };
      } catch (dbError) {
        console.error('Database error on update:', dbError);
        throw new BadRequestException(`Database error: ${dbError.message}`);
      }

    } catch (error) {
      console.error('Full error:', {
        name: error.name,
        message: error.message,
        code: error.code,
        stack: error.stack
      });
      throw error;
    }
  }

  // Hapus komentar (soft delete - bisa diubah status)
  async remove(id: string, userId: string, userRole: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      include: {
        replies: true
      }
    });

    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }

    // ADMIN bisa hapus semua, EDITOR bisa hapus komentar di artikelnya sendiri
    if (userRole === 'USER' && comment.userId !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    // Jika komentar punya reply, hapus semua reply dulu
    if (comment.replies.length > 0) {
      await this.prisma.comment.deleteMany({
        where: { parentId: id }
      });
    }

    await this.prisma.comment.delete({
      where: { id }
    });

    return {
      success: true,
      message: 'Comment deleted successfully'
    };
  }

  // Approve/Reject komentar (moderasi)
  async moderate(id: string, isApproved: boolean, userRole: string) {
    // Hanya ADMIN dan EDITOR yang bisa moderasi
    if (userRole !== 'ADMIN' && userRole !== 'EDITOR') {
      throw new ForbiddenException('You are not authorized to moderate comments');
    }

    const comment = await this.prisma.comment.findUnique({
      where: { id }
    });

    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }

    const updatedComment = await this.prisma.comment.update({
      where: { id },
      data: { isApproved }
    });

    return {
      success: true,
      message: isApproved ? 'Comment approved' : 'Comment rejected',
      data: updatedComment
    };
  }

  // Hitung jumlah komentar per artikel
  async getCommentCount(articleId: string) {
    const count = await this.prisma.comment.count({
      where: {
        articleId,
        isApproved: true
      }
    });

    return {
      success: true,
      data: { articleId, count }
    };
  }
}