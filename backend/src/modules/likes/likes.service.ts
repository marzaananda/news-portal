import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class LikesService {
    constructor(private prisma: PrismaService) { }

    // LIKE artikel
    async like(articleId: string, userId: string) {
        // Cek apakah artikel ada
        const article = await this.prisma.article.findUnique({
            where: { id: articleId }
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

    // UNLIKE artikel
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

    // CEK status like user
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

    // HITUNG total likes artikel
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

    // GET artikel yang dilike user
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

    async getTrendingByLikes(limit: number = 10) {
        console.log('=== GET TRENDING BY LIKES (Simple Version) ===');
        console.log('Limit:', limit);

        try {
            // Ambil semua artikel yang sudah PUBLISHED
            const articles = await this.prisma.article.findMany({
                where: {
                    status: 'PUBLISHED'
                },
                take: 20, // Ambil 20 dulu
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
                    }
                }
            });

            // Hitung likes untuk setiap artikel
            const articlesWithLikes = [];

            for (const article of articles) {
                const likesCount = await this.prisma.like.count({
                    where: { articleId: article.id }
                });

                articlesWithLikes.push({
                    ...article,
                    likesCount
                });
            }

            // Urutkan berdasarkan likes terbanyak
            articlesWithLikes.sort((a, b) => b.likesCount - a.likesCount);

            // Ambil sesuai limit
            const result = articlesWithLikes.slice(0, limit);

            console.log(`Found ${result.length} trending articles`);

            return {
                success: true,
                data: result,
                meta: {
                    total: result.length,
                    limit
                }
            };
        } catch (error) {
            console.error('Error details:', {
                message: error.message,
                code: error.code,
                stack: error.stack
            });

            return {
                success: false,
                message: 'Failed to get trending articles',
                error: error.message
            };
        }
    }
}