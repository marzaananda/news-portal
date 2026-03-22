// src/modules/articles/articles.service.ts
import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { ArticleQueryDto } from './dto/article-query.dto';
import { slugify } from '../../common/utils/slugify.util';

@Injectable()
export class ArticlesService {
  constructor(private prisma: PrismaService) { }

  // ============= HELPER METHODS =============
  private formatArticleResponse(article: any) {
    if (!article) return null;

    const { tags, ...rest } = article;

    return {
      ...rest,
      tags: tags ? tags.map((t: any) => t.tag || t) : []
    };
  }

  private shuffleArray(array: any[]): any[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  // ============= CREATE =============
  async create(createArticleDto: CreateArticleDto, authorId: string) {
    const { tagIds, ...articleData } = createArticleDto;

    // Buat slug dari title
    const baseSlug = slugify(articleData.title);
    let slug = baseSlug;

    // Cek apakah slug sudah ada, jika ya tambahkan counter
    let counter = 1;
    while (await this.prisma.article.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    // Siapkan data untuk create
    const data: any = {
      ...articleData,
      slug,
      authorId,
      status: 'DRAFT', // Default status
    };

    // Handle tags jika ada
    if (tagIds && tagIds.length > 0) {
      data.tags = {
        create: tagIds.map(tagId => ({
          tag: {
            connect: { id: tagId }
          }
        }))
      };
    }

    const article = await this.prisma.article.create({
      data,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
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
        tags: {
          include: {
            tag: {
              select: {
                id: true,
                name: true,
                slug: true
              }
            }
          }
        }
      }
    });

    // Format response
    return {
      success: true,
      message: 'Article created successfully',
      data: this.formatArticleResponse(article)
    };
  }

  // ============= FIND ALL =============
  async findAll(query: ArticleQueryDto) {
    console.log('Query received:', query);

    if (query.tagIds && typeof query.tagIds === 'string') {
      console.log('tagIds is string, splitting...');
      query.tagIds = (query.tagIds as string).split(',').map(id => id.trim());
    }

    // Handle jika categoryIds datang sebagai string
    if (query.categoryIds && typeof query.categoryIds === 'string') {
      console.log('categoryIds is string, splitting...');
      query.categoryIds = (query.categoryIds as string).split(',').map(id => id.trim());
    }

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
      minViews
    } = query;

    const skip = (page - 1) * limit;

    // Build where condition
    const where: any = {};

    // Filter by status
    if (status) {
      where.status = status;
    }

    // Filter by category (single)
    if (categoryId) {
      where.categoryId = categoryId;
    }

    // Filter by multiple categories
    if (categoryIds && categoryIds.length > 0) {
      where.categoryId = { in: categoryIds };
    }

    // Filter by tag (single)
    if (tagId) {
      where.tags = {
        some: { tagId }
      };
    }

    // Filter by multiple tags
    if (tagIds && tagIds.length > 0) {
      where.tags = {
        some: { tagId: { in: tagIds } }
      };
    }

    // Filter by author
    if (authorId) {
      where.authorId = authorId;
    }

    // Filter by featured
    if (isFeatured !== undefined && isFeatured !== null) {
      // Konversi ke boolean dengan aman
      where.isFeatured = String(isFeatured).toLowerCase() === 'true' || String(isFeatured) === '1';
      console.log('Filter by isFeatured:', where.isFeatured);
    }


    // Filter by minimum views
    if (minViews !== undefined) {
      where.views = { gte: minViews };
    }

    // Filter by date range
    if (startDate || endDate) {
      where.createdAt = {};

      if (startDate) {
        // Jika format YYYY-MM-DD
        if (startDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
          const date = new Date(startDate);
          date.setHours(0, 0, 0, 0); // Mulai dari jam 00:00:00
          where.createdAt.gte = date;
        }
        // Jika format ISO
        else {
          where.createdAt.gte = new Date(startDate);
        }
      }

      if (endDate) {
        if (endDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
          const date = new Date(endDate);
          date.setHours(23, 59, 59, 999); // Sampai jam 23:59:59
          where.createdAt.lte = date;
        } else {
          where.createdAt.lte = new Date(endDate);
        }
      }
    }

    // Search
    if (search && search.trim() !== '') {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Sorting
    let orderBy: any = { createdAt: 'desc' }; // Default

    if (sortBy && sortOrder) {
      if (sortBy === 'random') {
        console.log('Random sort requested');
      } else {
        orderBy = { [sortBy]: sortOrder };
      }
    }

    console.log('Where condition:', JSON.stringify(where, null, 2));

    // Get articles
    let articles;
    let total;

    if (sortBy === 'random') {
      // Untuk random, ambil semua lalu acak
      articles = await this.prisma.article.findMany({
        where,
        include: {
          author: { select: { id: true, name: true, avatar: true } },
          category: { select: { id: true, name: true, slug: true } },
          tags: { include: { tag: { select: { id: true, name: true, slug: true } } } }
        }
      });

      // Acak array
      articles = this.shuffleArray(articles);

      // Apply pagination manual
      total = articles.length;
      articles = articles.slice(skip, skip + limit);
    } else {
      // Normal query with pagination
      [articles, total] = await Promise.all([
        this.prisma.article.findMany({
          where,
          skip,
          take: limit,
          orderBy,
          include: {
            author: { select: { id: true, name: true, avatar: true } },
            category: { select: { id: true, name: true, slug: true } },
            tags: { include: { tag: { select: { id: true, name: true, slug: true } } } }
          }
        }),
        this.prisma.article.count({ where })
      ]);
    }

    return {
      success: true,
      data: articles.map(article => this.formatArticleResponse(article)),
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrevious: page > 1
      }
    };
  }

  // ============= FIND ONE =============
  async findOne(id: string) {
    const article = await this.prisma.article.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            description: true
          }
        },
        tags: {
          include: {
            tag: {
              select: {
                id: true,
                name: true,
                slug: true
              }
            }
          }
        },
        seo: true
      }
    });

    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    // Increment views jika status PUBLISHED
    if (article.status === 'PUBLISHED') {
      await this.prisma.article.update({
        where: { id },
        data: { views: { increment: 1 } }
      });
    }

    return {
      success: true,
      data: this.formatArticleResponse(article)
    };
  }

  // ============= FIND BY SLUG =============
  async findBySlug(slug: string) {
    const article = await this.prisma.article.findUnique({
      where: { slug },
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
        tags: {
          include: {
            tag: {
              select: {
                id: true,
                name: true,
                slug: true
              }
            }
          }
        },
        seo: true
      }
    });

    if (!article) {
      throw new NotFoundException(`Article with slug ${slug} not found`);
    }

    // Increment views jika status PUBLISHED
    if (article.status === 'PUBLISHED') {
      await this.prisma.article.update({
        where: { id: article.id },
        data: { views: { increment: 1 } }
      });
    }

    return {
      success: true,
      data: this.formatArticleResponse(article)
    };
  }

  // ============= UPDATE =============
  async update(id: string, updateArticleDto: UpdateArticleDto, userId: string, userRole: string) {
    const { tagIds, ...articleData } = updateArticleDto;

    // Cek apakah article ada
    const existingArticle = await this.prisma.article.findUnique({
      where: { id },
      include: { tags: true }
    });

    if (!existingArticle) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    // Cek authorization: EDITOR hanya bisa update artikel sendiri
    if (userRole === 'EDITOR' && existingArticle.authorId !== userId) {
      throw new ForbiddenException('You can only update your own articles');
    }

    // Siapkan data update
    const data: any = { ...articleData };

    // Update slug jika title berubah
    if (articleData.title && articleData.title !== existingArticle.title) {
      const baseSlug = slugify(articleData.title);
      let slug = baseSlug;

      let counter = 1;
      while (await this.prisma.article.findUnique({
        where: { slug, NOT: { id } }
      })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      data.slug = slug;
    }

    // Handle tags update
    if (tagIds) {
      // Delete existing tags
      await this.prisma.articleTag.deleteMany({
        where: { articleId: id }
      });

      // Create new tags
      if (tagIds.length > 0) {
        data.tags = {
          create: tagIds.map(tagId => ({
            tag: {
              connect: { id: tagId }
            }
          }))
        };
      }
    }

    const article = await this.prisma.article.update({
      where: { id },
      data,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        category: true,
        tags: {
          include: {
            tag: {
              select: {
                id: true,
                name: true,
                slug: true
              }
            }
          }
        }
      }
    });

    return {
      success: true,
      message: 'Article updated successfully',
      data: this.formatArticleResponse(article)
    };
  }

  // ============= PUBLISH =============
  async publish(id: string, userId: string, userRole: string) {
    const article = await this.prisma.article.findUnique({
      where: { id }
    });

    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    // Cek authorization: EDITOR hanya bisa publish artikel sendiri
    if (userRole === 'EDITOR' && article.authorId !== userId) {
      throw new ForbiddenException('You can only publish your own articles');
    }

    const publishedArticle = await this.prisma.article.update({
      where: { id },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date()
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        category: true,
        tags: {
          include: {
            tag: {
              select: {
                id: true,
                name: true,
                slug: true
              }
            }
          }
        }
      }
    });

    return {
      success: true,
      message: 'Article published successfully',
      data: this.formatArticleResponse(publishedArticle)
    };
  }

  // ============= ARCHIVE =============
  async archive(id: string, userId: string, userRole: string) {
    const article = await this.prisma.article.findUnique({
      where: { id }
    });

    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    // Cek authorization: EDITOR hanya bisa archive artikel sendiri
    if (userRole === 'EDITOR' && article.authorId !== userId) {
      throw new ForbiddenException('You can only archive your own articles');
    }

    await this.prisma.article.update({
      where: { id },
      data: {
        status: 'ARCHIVED'
      }
    });

    return {
      success: true,
      message: 'Article archived successfully'
    };
  }

  // ============= REMOVE =============
  async remove(id: string, userId: string, userRole: string) {
    console.log('=== REMOVE SERVICE ===');
    console.log('Params:', { id, userId, userRole });

    try {
      // Cek apakah article ada
      const article = await this.prisma.article.findUnique({
        where: { id },
        include: {
          tags: true,
          seo: true
        }
      });

      console.log('Article found:', article ? 'Yes' : 'No');

      if (!article) {
        throw new NotFoundException(`Article with ID ${id} not found`);
      }

      // Hanya ADMIN yang bisa delete
      if (userRole !== 'ADMIN') {
        throw new ForbiddenException('Only admin can delete articles');
      }

      // Gunakan transaction untuk menghapus relasi dan article
      await this.prisma.$transaction(async (prisma) => {
        // Hapus tags terlebih dahulu
        if (article.tags && article.tags.length > 0) {
          console.log('Deleting tags...');
          await prisma.articleTag.deleteMany({
            where: { articleId: id }
          });
        }

        // Hapus SEO jika ada
        if (article.seo) {
          console.log('Deleting SEO...');
          await prisma.seoMeta.delete({
            where: { articleId: id }
          });
        }

        // Hapus article
        console.log('Deleting article...');
        await prisma.article.delete({
          where: { id }
        });
      });

      console.log('Article deleted successfully');

      return {
        success: true,
        message: 'Article deleted successfully'
      };

    } catch (error) {
      console.error('SERVICE ERROR:', {
        name: error.name,
        message: error.message,
        code: error.code,
        stack: error.stack
      });

      // Throw dengan pesan yang lebih jelas
      if (error.code === 'P2025') {
        throw new NotFoundException('Article not found');
      }
      if (error.code === 'P2003') {
        throw new BadRequestException('Cannot delete article because it has related records');
      }

      throw error;
    }
  }

  // ============= GET MY ARTICLES =============
  async getMyArticles(userId: string, query: ArticleQueryDto) {
    console.log('=== GET MY ARTICLES SERVICE ===');
    console.log('User ID:', userId);
    console.log('Query:', query);

    try {
      const { page = 1, limit = 10, status } = query;
      const skip = (page - 1) * limit;

      console.log('Pagination:', { page, limit, skip });

      const where: any = {
        authorId: userId
      };

      if (status) {
        where.status = status;
      }

      console.log('Where condition:', JSON.stringify(where, null, 2));

      const articles = await this.prisma.article.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              slug: true
            }
          },
          tags: {
            include: {
              tag: {
                select: {
                  id: true,
                  name: true
                }
              }
            }
          }
        }
      });

      console.log(`Found ${articles.length} articles`);

      const total = await this.prisma.article.count({ where });
      console.log('Total count:', total);

      // Format response
      const formattedArticles = articles.map(article => ({
        ...article,
        tags: article.tags.map((t: any) => t.tag)
      }));

      return {
        success: true,
        data: formattedArticles,
        meta: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };

    } catch (error) {
      console.error('ERROR IN GET MY ARTICLES:');
      console.error('Name:', error.name);
      console.error('Message:', error.message);
      console.error('Stack:', error.stack);
      console.error('Code:', error.code);

      throw error;
    }
  }

  // ============= GET RELATED ARTICLES =============
  async getRelatedArticles(articleId: string, limit: number = 5) {
    const article = await this.prisma.article.findUnique({
      where: { id: articleId },
      include: {
        tags: { select: { tagId: true } },
        category: { select: { id: true } }
      }
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const tagIds = article.tags.map(t => t.tagId);
    const categoryId = article.category.id;

    const related = await this.prisma.article.findMany({
      where: {
        id: { not: articleId },
        status: 'PUBLISHED',
        OR: [
          { categoryId: categoryId },
          { tags: { some: { tagId: { in: tagIds } } } }
        ]
      },
      take: limit,
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        category: { select: { id: true, name: true, slug: true } },
        tags: { include: { tag: { select: { id: true, name: true, slug: true } } } }
      },
      orderBy: { views: 'desc' }
    });

    return {
      success: true,
      data: related.map(article => this.formatArticleResponse(article))
    };
  }

  // ============= GET ARTICLES BY AUTHOR =============
  async getArticlesByAuthor(authorId: string, query: ArticleQueryDto) {
    query.authorId = authorId;
    return this.findAll(query);
  }

  // ============= GET ARCHIVE =============
  async getArchive() {
    const articles = await this.prisma.article.findMany({
      where: { status: 'PUBLISHED' },
      select: { publishedAt: true },
      orderBy: { publishedAt: 'desc' }
    });

    // Group by year-month
    const archive = {};

    articles.forEach(article => {
      if (article.publishedAt) {
        const date = new Date(article.publishedAt);
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const key = `${year}-${month.toString().padStart(2, '0')}`;

        if (!archive[key]) {
          archive[key] = {
            year,
            month,
            count: 0
          };
        }
        archive[key].count++;
      }
    });

    return {
      success: true,
      data: Object.values(archive)
    };
  }
}