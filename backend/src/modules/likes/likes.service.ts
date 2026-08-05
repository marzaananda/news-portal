// src/modules/likes/likes.service.ts
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notification/notifications.service';
import { NotificationType, NotificationPriority } from '@prisma/client'; // ✅ Import dari Prisma

@Injectable()
export class LikesService {
    constructor(
        private prisma: PrismaService,
        private notificationsService: NotificationsService,
    ) { }

    // ✅ LIKE artikel + Notifikasi
    async like(articleId: string, userId: string) {
        // Cek apakah artikel ada
        const article = await this.prisma.article.findUnique({
            where: { id: articleId },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        username: true,
                    }
                }
            }
        });

        if (!article) {
            throw new NotFoundException(`Article with ID ${articleId} not found`);
        }

        // Cek apakah sudah like
        const existingLike = await this.prisma.like.findUnique({
            where: {
                articleId_userId: {
                    articleId,
                    userId
                }
            }
        });

        if (existingLike) {
            throw new ConflictException('You already liked this article');
        }

        // Buat like
        const like = await this.prisma.like.create({
            data: {
                articleId,
                userId
            }
        });

        // ✅ Kirim notifikasi ke author artikel (jika bukan author sendiri)
        if (article.authorId !== userId) {
            const liker = await this.prisma.user.findUnique({
                where: { id: userId },
                select: { name: true, username: true }
            });

            await this.notificationsService.create({
                type: NotificationType.ARTICLE_LIKE, // ✅ Dari Prisma
                title: 'New Like on Your Article ❤️',
                message: `${liker?.name || liker?.username || 'Someone'} liked your article "${article.title}"`,
                userId: article.authorId,
                actorId: userId,
                priority: NotificationPriority.LOW, // ✅ Dari Prisma
                link: `/articles/${article.slug}`,
                metadata: {
                    articleId,
                    articleTitle: article.title,
                    articleSlug: article.slug,
                    likerId: userId,
                    likerName: liker?.name,
                    likerUsername: liker?.username,
                },
            });
        }

        // Hitung total likes
        const totalLikes = await this.prisma.like.count({
            where: { articleId }
        });

        return {
            success: true,
            message: 'Article liked successfully',
            data: {
                liked: true,
                totalLikes
            }
        };
    }

    // ✅ UNLIKE artikel
    async unlike(articleId: string, userId: string) {
        // Cek apakah like ada
        const like = await this.prisma.like.findUnique({
            where: {
                articleId_userId: {
                    articleId,
                    userId
                }
            }
        });

        if (!like) {
            throw new NotFoundException('You have not liked this article');
        }

        // Hapus like
        await this.prisma.like.delete({
            where: {
                articleId_userId: {
                    articleId,
                    userId
                }
            }
        });

        // Hitung total likes
        const totalLikes = await this.prisma.like.count({
            where: { articleId }
        });

        return {
            success: true,
            message: 'Article unliked successfully',
            data: {
                liked: false,
                totalLikes
            }
        };
    }

    // ✅ CEK status like user
    async checkLikeStatus(articleId: string, userId: string) {
        const like = await this.prisma.like.findUnique({
            where: {
                articleId_userId: {
                    articleId,
                    userId
                }
            }
        });

        return {
            success: true,
            data: {
                liked: !!like
            }
        };
    }

    // ✅ HITUNG total likes artikel
    async getTotalLikes(articleId: string) {
        const total = await this.prisma.like.count({
            where: { articleId }
        });

        return {
            success: true,
            data: {
                articleId,
                totalLikes: total
            }
        };
    }

    // ✅ GET artikel yang dilike user
    async getUserLikes(userId: string, page: number = 1, limit: number = 10) {
        const skip = (page - 1) * limit;

        const [likes, total] = await Promise.all([
            this.prisma.like.findMany({
                where: { userId },
                skip,
                take: limit,
                include: {
                    article: {
                        include: {
                            author: {
                                select: {
                                    id: true,
                                    name: true,
                                    avatar: true
                                }
                            },
                            category: {
                                select: {
                                    id: true,
                                    name: true,
                                    slug: true
                                }
                            },
                            _count: {
                                select: { likes: true, comments: true }
                            }
                        }
                    }
                },
                orderBy: { createdAt: 'desc' }
            }),
            this.prisma.like.count({ where: { userId } })
        ]);

        const articles = likes.map(like => ({
            ...like.article,
            likedAt: like.createdAt
        }));

        return {
            success: true,
            data: articles,
            meta: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        };
    }

    // ✅ GET trending by likes
    async getTrendingByLikes(limit: number = 10) {
        console.log('=== GET TRENDING BY LIKES ===');
        console.log('Limit:', limit);

        try {
            const articles = await this.prisma.article.findMany({
                where: {
                    status: 'PUBLISHED'
                },
                take: 20,
                select: {
                    id: true,
                    title: true,
                    slug: true,
                    excerpt: true,
                    featuredImage: true,
                    views: true,
                    createdAt: true,
                    author: {
                        select: {
                            id: true,
                            name: true,
                            avatar: true
                        }
                    },
                    category: {
                        select: {
                            id: true,
                            name: true,
                            slug: true
                        }
                    },
                    _count: {
                        select: {
                            likes: true,
                            comments: true,
                        }
                    }
                },
                orderBy: {
                    likes: {
                        _count: 'desc'
                    }
                }
            });

            const result = articles.map(article => ({
                ...article,
                likesCount: article._count.likes,
                commentsCount: article._count.comments,
            }));

            const limitedResult = result.slice(0, limit);

            console.log(`Found ${limitedResult.length} trending articles`);

            return {
                success: true,
                data: limitedResult,
                meta: {
                    total: limitedResult.length,
                    limit
                }
            };
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            const errorStack = error instanceof Error ? error.stack : undefined;
            
            console.error('Error details:', {
                message: errorMessage,
                stack: errorStack
            });

            return {
                success: false,
                message: 'Failed to get trending articles',
                error: errorMessage
            };
        }
    }

    // ✅ LIKE comment + Notifikasi
    async likeComment(commentId: string, userId: string) {
        const comment = await this.prisma.comment.findUnique({
            where: { id: commentId },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        username: true,
                    }
                },
                article: {
                    select: {
                        id: true,
                        title: true,
                        slug: true,
                    }
                }
            }
        });

        if (!comment) {
            throw new NotFoundException('Comment not found');
        }

        // Cek apakah sudah like comment ini
        const existingLike = await this.prisma.like.findFirst({
            where: {
                userId,
                commentId,
            }
        });

        if (existingLike) {
            throw new ConflictException('You already liked this comment');
        }

        // Buat like untuk comment
        const like = await this.prisma.like.create({
            data: {
                userId,
                commentId,
                articleId: comment.articleId,
            }
        });

        // ✅ Kirim notifikasi ke author comment (jika bukan author sendiri)
        if (comment.authorId !== userId) {
            const liker = await this.prisma.user.findUnique({
                where: { id: userId },
                select: { name: true, username: true }
            });

            await this.notificationsService.create({
                type: NotificationType.COMMENT_LIKE, // ✅ Dari Prisma
                title: 'Someone Liked Your Comment ❤️',
                message: `${liker?.name || liker?.username || 'Someone'} liked your comment on "${comment.article?.title}"`,
                userId: comment.authorId,
                actorId: userId,
                priority: NotificationPriority.LOW, // ✅ Dari Prisma
                link: `/articles/${comment.article?.slug}#comment-${commentId}`,
                metadata: {
                    commentId,
                    articleId: comment.articleId,
                    articleTitle: comment.article?.title,
                    articleSlug: comment.article?.slug,
                },
            });
        }

        // Hitung total likes comment
        const totalLikes = await this.prisma.like.count({
            where: { commentId }
        });

        return {
            success: true,
            message: 'Comment liked successfully',
            data: {
                liked: true,
                totalLikes
            }
        };
    }

    // ✅ UNLIKE comment
    async unlikeComment(commentId: string, userId: string) {
        const like = await this.prisma.like.findFirst({
            where: {
                userId,
                commentId,
            }
        });

        if (!like) {
            throw new NotFoundException('You have not liked this comment');
        }

        await this.prisma.like.delete({
            where: { id: like.id }
        });

        const totalLikes = await this.prisma.like.count({
            where: { commentId }
        });

        return {
            success: true,
            message: 'Comment unliked successfully',
            data: {
                liked: false,
                totalLikes
            }
        };
    }

    // ✅ CEK status like comment
    async checkCommentLikeStatus(commentId: string, userId: string) {
        const like = await this.prisma.like.findFirst({
            where: {
                userId,
                commentId,
            }
        });

        return {
            success: true,
            data: {
                liked: !!like
            }
        };
    }

    // ✅ HITUNG total likes comment
    async getTotalCommentLikes(commentId: string) {
        const total = await this.prisma.like.count({
            where: { commentId }
        });

        return {
            success: true,
            data: {
                commentId,
                totalLikes: total
            }
        };
    }
}