import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSeoDto } from './dto/create-seo.dto';
import { UpdateSeoDto } from './dto/update-seo.dto';
import { slugify } from '../../common/utils/slugify.util';

@Injectable()
export class SeoService {
  constructor(private prisma: PrismaService) {}

  // Buat SEO untuk artikel
  async create(createSeoDto: CreateSeoDto) {
    const { articleId, ...seoData } = createSeoDto;

    // Cek apakah artikel ada
    const article = await this.prisma.article.findUnique({
      where: { id: articleId }
    });

    if (!article) {
      throw new NotFoundException(`Article with ID ${articleId} not found`);
    }

    // Cek apakah sudah ada SEO untuk artikel ini
    const existingSeo = await this.prisma.seoMeta.findUnique({
      where: { articleId }
    });

    if (existingSeo) {
      // Jika sudah ada, update saja
      return this.update(existingSeo.id, createSeoDto);
    }

    // Generate default meta title jika tidak ada
    let metaTitle = seoData.metaTitle;
    if (!metaTitle) {
      metaTitle = `${article.title} | Portal Berita`;
    }

    // Generate default meta description jika tidak ada
    let metaDescription = seoData.metaDescription;
    if (!metaDescription && article.excerpt) {
      metaDescription = article.excerpt.substring(0, 157) + '...';
    }

    // Generate meta keywords dari tags jika tidak ada
    let metaKeywords = seoData.metaKeywords;
    if (!metaKeywords) {
      const tags = await this.prisma.articleTag.findMany({
        where: { articleId },
        include: { tag: true }
      });
      metaKeywords = tags.map(t => t.tag.name).join(', ');
    }

    const seo = await this.prisma.seoMeta.create({
      data: {
        articleId,
        metaTitle,
        metaDescription,
        metaKeywords
      },
      include: {
        article: {
          select: {
            id: true,
            title: true,
            slug: true
          }
        }
      }
    });

    return {
      success: true,
      message: 'SEO meta created successfully',
      data: seo
    };
  }

  // Update SEO
  async update(id: string, updateSeoDto: UpdateSeoDto) {
    const existingSeo = await this.prisma.seoMeta.findUnique({
      where: { id }
    });

    if (!existingSeo) {
      throw new NotFoundException(`SEO meta with ID ${id} not found`);
    }

    const seo = await this.prisma.seoMeta.update({
      where: { id },
      data: updateSeoDto,
      include: {
        article: {
          select: {
            id: true,
            title: true,
            slug: true
          }
        }
      }
    });

    return {
      success: true,
      message: 'SEO meta updated successfully',
      data: seo
    };
  }

  // Get SEO by article ID
  async findByArticleId(articleId: string) {
    const seo = await this.prisma.seoMeta.findUnique({
      where: { articleId },
      include: {
        article: {
          select: {
            id: true,
            title: true,
            slug: true,
            excerpt: true
          }
        }
      }
    });

    // Jika tidak ada SEO, generate default
    if (!seo) {
      const article = await this.prisma.article.findUnique({
        where: { id: articleId }
      });

      if (!article) {
        throw new NotFoundException(`Article with ID ${articleId} not found`);
      }

      // Return default SEO data
      return {
        success: true,
        data: {
          metaTitle: `${article.title} | Portal Berita`,
          metaDescription: article.excerpt?.substring(0, 157) + '...' || 'Baca artikel menarik di Portal Berita',
          metaKeywords: '',
          article
        },
        generated: true
      };
    }

    return {
      success: true,
      data: seo
    };
  }

  // Get SEO by ID
  async findOne(id: string) {
    const seo = await this.prisma.seoMeta.findUnique({
      where: { id },
      include: {
        article: {
          select: {
            id: true,
            title: true,
            slug: true
          }
        }
      }
    });

    if (!seo) {
      throw new NotFoundException(`SEO meta with ID ${id} not found`);
    }

    return {
      success: true,
      data: seo
    };
  }

  // Generate SEO untuk semua artikel yang belum punya SEO
  async generateMissingSeo() {
    // Cari artikel yang belum punya SEO
    const articlesWithoutSeo = await this.prisma.article.findMany({
      where: {
        seo: null,
        status: 'PUBLISHED'
      },
      include: {
        tags: {
          include: { tag: true }
        }
      }
    });

    let created = 0;
    for (const article of articlesWithoutSeo) {
      // Generate keywords dari tags
      const keywords = article.tags.map(t => t.tag.name).join(', ');
      
      await this.prisma.seoMeta.create({
        data: {
          articleId: article.id,
          metaTitle: `${article.title} | Portal Berita`,
          metaDescription: article.excerpt?.substring(0, 157) + '...' || 'Baca artikel menarik di Portal Berita',
          metaKeywords: keywords
        }
      });
      created++;
    }

    return {
      success: true,
      message: `Generated SEO for ${created} articles`,
      data: { created }
    };
  }

  // Delete SEO
  async remove(id: string) {
    const seo = await this.prisma.seoMeta.findUnique({
      where: { id }
    });

    if (!seo) {
      throw new NotFoundException(`SEO meta with ID ${id} not found`);
    }

    await this.prisma.seoMeta.delete({
      where: { id }
    });

    return {
      success: true,
      message: 'SEO meta deleted successfully'
    };
  }
}