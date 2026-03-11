// src/modules/articles/articles.service.ts
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { ArticleQueryDto } from './dto/article-query.dto';
import { slugify } from '../../common/utils/slugify.util';

@Injectable()
export class ArticlesService {
  constructor(private prisma: PrismaService) { }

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

// src/modules/articles/articles.service.ts - bagian findAll

async findAll(query: ArticleQueryDto) {
  console.log('Query received:', query);
  
  // Set default values jika undefined
  const page = query.page && query.page > 0 ? query.page : 1;
  const limit = query.limit && query.limit > 0 ? query.limit : 10;
  const { search, categoryId, tagId, status, sortBy, sortOrder } = query;

  const skip = (page - 1) * limit;

  // Build where condition
  const where: any = {};

  if (status) {
    where.status = status;
    console.log('Filter by status:', status);
  }

  if (categoryId) {
    where.categoryId = categoryId;
  }

  if (tagId) {
    where.tags = {
      some: {
        tagId: tagId
      }
    };
  }

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { content: { contains: search, mode: 'insensitive' } },
      { excerpt: { contains: search, mode: 'insensitive' } }
    ];
  }

  // Tentukan orderBy dengan aman
  let orderBy: any = { createdAt: 'desc' }; // Default
  
  if (sortBy && sortOrder) {
    // Pastikan sortBy adalah field yang valid di schema
    const validSortFields = ['createdAt', 'views', 'title', 'publishedAt'];
    if (validSortFields.includes(sortBy)) {
      orderBy = { [sortBy]: sortOrder };
    }
  }

  console.log('Skip:', skip, 'Take:', limit);
  console.log('Where:', JSON.stringify(where, null, 2));
  console.log('OrderBy:', orderBy);

  // Get articles and total count
  const [articles, total] = await Promise.all([
    this.prisma.article.findMany({
      where,
      skip,           // ← PASTIKAN INI NUMBER, bukan undefined
      take: limit,    // ← PASTIKAN INI NUMBER, bukan undefined
      orderBy,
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
        }
      }
    }),
    this.prisma.article.count({ where })
  ]);

  console.log(`Found ${articles.length} articles, total: ${total}`);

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
            // HAPUS bio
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
        // HAPUS _count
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

  async findBySlug(slug: string) {
    const article = await this.prisma.article.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true
            // HAPUS bio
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
        // HAPUS _count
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

  async remove(id: string, userId: string, userRole: string) {
    const article = await this.prisma.article.findUnique({
      where: { id }
    });

    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    // Hanya ADMIN yang bisa delete artikel (EDITOR tidak bisa delete)
    if (userRole !== 'ADMIN') {
      throw new ForbiddenException('Only admin can delete articles');
    }

    await this.prisma.article.delete({
      where: { id }
    });

    return {
      success: true,
      message: 'Article deleted successfully'
    };
  }

  async getMyArticles(userId: string, query: ArticleQueryDto) {
    const { page, limit, status } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      authorId: userId
    };

    if (status) {
      where.status = status;
    }

    const [articles, total] = await Promise.all([
      this.prisma.article.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc'
        },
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
          // HAPUS _count
        }
      }),
      this.prisma.article.count({ where })
    ]);

    return {
      success: true,
      data: articles.map(article => this.formatArticleResponse(article)),
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  private formatArticleResponse(article: any) {
    const { tags, ...rest } = article;

    return {
      ...rest,
      tags: tags ? tags.map((t: any) => t.tag || t) : []
    };
  }
}