// src/modules/articles/articles.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { slugify } from '../../common/utils/slugify.util';

@Injectable()
export class ArticlesService {
  constructor(private prisma: PrismaService) {}

  async create(createArticleDto: CreateArticleDto, authorId: string) {
    const { tags, ...articleData } = createArticleDto;
    
    const slug = slugify(articleData.title);
    
    const data: any = {
      ...articleData,
      slug,
      authorId,
      status: 'DRAFT',
    };

    if (tags && tags.length > 0) {
      data.tags = {
        create: tags.map(tagId => ({
          tag: {
            connect: { id: tagId }
          }
        }))
      };
    }

    return this.prisma.article.create({
      data,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
            // HAPUS bio karena tidak ada di schema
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
  }

  async findAll(query: any) {
    const { 
      page = 1, 
      limit = 10, 
      category, 
      status,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = query;
    
    const skip = (page - 1) * limit;
    
    const where: any = {};
    
    if (category) where.categoryId = category;
    if (status) where.status = status;
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    const [articles, total] = await Promise.all([
      this.prisma.article.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder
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
          // HAPUS _count karena tidak ada model Comment/Like
        }
      }),
      this.prisma.article.count({ where })
    ]);
    
    // Transform tags
    const formattedArticles = articles.map(article => ({
      ...article,
      tags: article.tags.map(at => at.tag)
    }));
    
    return {
      data: formattedArticles,
      meta: {
        page: Number(page),
        limit: Number(limit),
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

    // Increment views
    await this.prisma.article.update({
      where: { id },
      data: { views: { increment: 1 } }
    });

    return {
      ...article,
      tags: article.tags.map(at => at.tag)
    };
  }

  async update(id: string, updateArticleDto: UpdateArticleDto) {
    const { tags, ...articleData } = updateArticleDto;
    
    await this.findOne(id);
    
    const data: any = { ...articleData };
    
    if (articleData.title) {
      data.slug = slugify(articleData.title);
    }
    
    if (tags) {
      // Delete existing tags
      await this.prisma.articleTag.deleteMany({
        where: { articleId: id }
      });
      
      if (tags.length > 0) {
        data.tags = {
          create: tags.map(tagId => ({
            tag: {
              connect: { id: tagId }
            }
          }))
        };
      }
    }
    
    return this.prisma.article.update({
      where: { id },
      data,
      include: {
        author: {
          select: { id: true, name: true, email: true, avatar: true }
        },
        category: true,
        tags: {
          include: { tag: true }
        }
      }
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    
    return this.prisma.article.delete({
      where: { id }
    });
  }

  async findBySlug(slug: string) {
    const article = await this.prisma.article.findUnique({
      where: { slug },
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
        },
        seo: true
      }
    });

    if (!article) {
      throw new NotFoundException(`Article with slug ${slug} not found`);
    }

    // Increment views
    await this.prisma.article.update({
      where: { id: article.id },
      data: { views: { increment: 1 } }
    });

    return {
      ...article,
      tags: article.tags.map(at => at.tag)
    };
  }

  async getTrending(limit: number = 10) {
    const articles = await this.prisma.article.findMany({
      where: {
        status: 'PUBLISHED',
        publishedAt: { not: null }
      },
      orderBy: {
        views: 'desc'
      },
      take: limit,
      include: {
        author: {
          select: { id: true, name: true, avatar: true }
        },
        category: {
          select: { id: true, name: true, slug: true }
        },
        tags: {
          include: {
            tag: {
              select: { id: true, name: true, slug: true }
            }
          }
        }
      }
    });

    // Transform tags
    return articles.map(article => ({
      ...article,
      tags: article.tags.map(at => at.tag)
    }));
  }
}