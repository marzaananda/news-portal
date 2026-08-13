// src/modules/tags/tags.service.ts
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { slugify } from '../../common/utils/slugify.util';

@Injectable()
export class TagsService {
  constructor(private prisma: PrismaService) { }

  async create(createTagDto: CreateTagDto) {
    const { name } = createTagDto;

    const slug = slugify(name);

    const existingTag = await this.prisma.tag.findUnique({
      where: { slug }
    });

    if (existingTag) {
      throw new ConflictException('Tag with this name already exists');
    }

    const tag = await this.prisma.tag.create({
      data: {
        name,
        slug,
      },
    });

    return {
      success: true,
      message: 'Tag created successfully',
      data: tag
    };
  }

  async findAll() {
    const tags = await this.prisma.tag.findMany({
      include: {
        _count: {
          select: { articles: true }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });

    const formattedTags = tags.map(tag => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      articleCount: tag._count.articles
    }));

    return {
      success: true,
      data: formattedTags,
      total: tags.length
    };
  }

  async findOne(id: string) {
    const tag = await this.prisma.tag.findUnique({
      where: { id },
      include: {
        articles: {
          include: {
            article: {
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
            }
          },
          take: 20,
          orderBy: {
            article: {
              createdAt: 'desc'
            }
          }
        },
        _count: {
          select: { articles: true }
        }
      }
    });

    if (!tag) {
      throw new NotFoundException(`Tag with ID ${id} not found`);
    }

    const articles = tag.articles.map(at => at.article);

    return {
      success: true,
      data: {
        id: tag.id,
        name: tag.name,
        slug: tag.slug,
        articleCount: tag._count.articles,
        articles
      }
    };
  }

  async findBySlug(slug: string) {
    const tag = await this.prisma.tag.findUnique({
      where: { slug },
      include: {
        articles: {
          include: {
            article: {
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
            }
          },
          take: 20,
          orderBy: {
            article: {
              createdAt: 'desc'
            }
          }
        },
        _count: {
          select: { articles: true }
        }
      }
    });

    if (!tag) {
      throw new NotFoundException(`Tag with slug ${slug} not found`);
    }

    const articles = tag.articles.map(at => at.article);

    return {
      success: true,
      data: {
        id: tag.id,
        name: tag.name,
        slug: tag.slug,
        articleCount: tag._count.articles,
        articles
      }
    };
  }

  async update(id: string, updateTagDto: UpdateTagDto) {
    const { name } = updateTagDto;

    await this.findOne(id);

    const data: any = {};
    if (name) {
      data.name = name;
      data.slug = slugify(name);

      const existingTag = await this.prisma.tag.findUnique({
        where: { slug: data.slug }
      });

      if (existingTag && existingTag.id !== id) {
        throw new ConflictException('Tag with this name already exists');
      }
    }

    const tag = await this.prisma.tag.update({
      where: { id },
      data,
    });

    return {
      success: true,
      message: 'Tag updated successfully',
      data: tag
    };
  }

  async remove(id: string) {
    await this.findOne(id);

    const tagWithArticles = await this.prisma.tag.findUnique({
      where: { id },
      include: {
        _count: {
          select: { articles: true }
        }
      }
    });

    if (tagWithArticles._count.articles > 0) {
      throw new ConflictException(
        `Cannot delete tag that is used in ${tagWithArticles._count.articles} articles. Remove tag from articles first.`
      );
    }

    await this.prisma.tag.delete({
      where: { id },
    });

    return {
      success: true,
      message: 'Tag deleted successfully'
    };
  }

  async getPopularTags(limit: number = 10) {
    const tags = await this.prisma.tag.findMany({
      take: limit,
      include: {
        _count: {
          select: { articles: true }
        }
      },
      orderBy: {
        articles: {
          _count: 'desc'
        }
      }
    });

    return {
      success: true,
      data: tags.map(tag => ({
        id: tag.id,
        name: tag.name,
        slug: tag.slug,
        articleCount: tag._count.articles
      }))
    };
  }



  async getTagsChartData(months: number = 6) {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - months, 1);
    
    // Ambil semua artikel PUBLISHED dalam periode tertentu, beserta tags-nya
    const articles = await this.prisma.article.findMany({
      where: {
        createdAt: {
          gte: startDate,
        },
        status: 'PUBLISHED',
      },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Buat map untuk per bulan (6 bulan terakhir)
    const monthMap: Record<string, number> = {};
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = date.toLocaleString('en-US', { month: 'short', year: '2-digit' });
      monthMap[key] = 0;
    }

    // ✅ Hitung TOTAL tags yang digunakan di setiap bulan
    articles.forEach(article => {
      const date = new Date(article.createdAt);
      const key = date.toLocaleString('en-US', { month: 'short', year: '2-digit' });
      
      if (monthMap[key] !== undefined) {
        // ✅ Tambahkan jumlah tags yang digunakan di artikel ini
        monthMap[key] += article.tags.length;
      }
    });

    // Konversi ke array untuk chart
    const result = Object.entries(monthMap).map(([month, count]) => ({
      month,
      count,
    }));

    return result;
  }

  // ✅ TAMBAHKAN METHOD INI (Tags Usage)
  async getTagsUsage(limit: number = 10) {
    const tags = await this.prisma.tag.findMany({
      take: limit,
      include: {
        _count: {
          select: {
            articles: true,
          },
        },
      },
      orderBy: {
        articles: {
          _count: 'desc',
        },
      },
    });

    return tags.map(tag => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      usageCount: tag._count.articles,
    }));
  }
}