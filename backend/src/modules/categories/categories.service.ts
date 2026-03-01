// src/modules/categories/categories.service.ts
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { slugify } from '../../common/utils/slugify.util';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async create(createCategoryDto: CreateCategoryDto) {
    const { name, description } = createCategoryDto;
    
    // Buat slug dari name
    const slug = slugify(name);
    
    // Cek apakah category dengan slug yang sama sudah ada
    const existingCategory = await this.prisma.category.findUnique({
      where: { slug }
    });

    if (existingCategory) {
      throw new ConflictException('Category with this name already exists');
    }

    // Buat category baru
    const category = await this.prisma.category.create({
      data: {
        name,
        slug,
        description,
      },
    });

    return {
      success: true,
      message: 'Category created successfully',
      data: category
    };
  }

  async findAll() {
    const categories = await this.prisma.category.findMany({
      include: {
        _count: {
          select: { articles: true }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });

    return {
      success: true,
      data: categories,
      total: categories.length
    };
  }

  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        articles: {
          select: {
            id: true,
            title: true,
            slug: true,
            status: true,
            createdAt: true
          },
          take: 10, // Ambil 10 artikel terbaru
          orderBy: {
            createdAt: 'desc'
          }
        },
        _count: {
          select: { articles: true }
        }
      }
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return {
      success: true,
      data: category
    };
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: {
        articles: {
          where: { status: 'PUBLISHED' },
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
            }
          },
          take: 20,
          orderBy: {
            createdAt: 'desc'
          }
        },
        _count: {
          select: { articles: true }
        }
      }
    });

    if (!category) {
      throw new NotFoundException(`Category with slug ${slug} not found`);
    }

    return {
      success: true,
      data: category
    };
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto) {
    const { name, description } = updateCategoryDto;
    
    // Cek apakah category ada
    await this.findOne(id);

    // Siapkan data update
    const data: any = {};
    if (name) {
      data.name = name;
      data.slug = slugify(name);
      
      // Cek apakah slug baru sudah dipakai category lain
      const existingCategory = await this.prisma.category.findUnique({
        where: { slug: data.slug }
      });
      
      if (existingCategory && existingCategory.id !== id) {
        throw new ConflictException('Category with this name already exists');
      }
    }
    if (description !== undefined) data.description = description;

    const category = await this.prisma.category.update({
      where: { id },
      data,
    });

    return {
      success: true,
      message: 'Category updated successfully',
      data: category
    };
  }

  async remove(id: string) {
    // Cek apakah category ada
    await this.findOne(id);

    // Cek apakah category masih memiliki artikel
    const categoryWithArticles = await this.prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { articles: true }
        }
      }
    });

    if (categoryWithArticles._count.articles > 0) {
      throw new ConflictException(
        `Cannot delete category that still has ${categoryWithArticles._count.articles} articles. Move or delete articles first.`
      );
    }

    await this.prisma.category.delete({
      where: { id },
    });

    return {
      success: true,
      message: 'Category deleted successfully'
    };
  }

  async getCategoriesWithArticleCount() {
    const categories = await this.prisma.category.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        _count: {
          select: { articles: true }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });

    return {
      success: true,
      data: categories
    };
  }
}