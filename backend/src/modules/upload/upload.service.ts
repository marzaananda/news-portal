// src/modules/upload/upload.service.ts
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UploadService {
  constructor(private prisma: PrismaService) {}

  // Upload gambar untuk artikel
  async uploadArticleImage(file: Express.Multer.File, articleId: string) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // Cek apakah artikel ada
    const article = await this.prisma.article.findUnique({
      where: { id: articleId }
    });

    if (!article) {
      // Hapus file yang sudah diupload
      this.deleteFile(file.path);
      throw new NotFoundException(`Article with ID ${articleId} not found`);
    }

    // Hapus gambar lama jika ada
    if (article.featuredImage) {
      this.deleteFile(article.featuredImage);
    }

    // Simpan path gambar (tanpa optimize dulu)
    const imagePath = file.path.replace(/\\/g, '/');

    // Update artikel dengan path gambar
    const updatedArticle = await this.prisma.article.update({
      where: { id: articleId },
      data: { featuredImage: imagePath }
    });

    return {
      success: true,
      message: 'Image uploaded successfully',
      data: {
        imageUrl: imagePath,
        article: updatedArticle
      }
    };
  }

  // Upload avatar user
  async uploadAvatar(file: Express.Multer.File, userId: string) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // Cek user
    const user = await this.prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      this.deleteFile(file.path);
      throw new NotFoundException('User not found');
    }

    // Hapus avatar lama jika ada
    if (user.avatar) {
      this.deleteFile(user.avatar);
    }

    const imagePath = file.path.replace(/\\/g, '/');

    // Update user
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { avatar: imagePath },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true
      }
    });

    return {
      success: true,
      message: 'Avatar uploaded successfully',
      data: updatedUser
    };
  }

  // Hapus file
  private deleteFile(filePath: string) {
    try {
      const fullPath = path.join(process.cwd(), filePath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    } catch (error) {
      console.error('Failed to delete file:', error);
    }
  }
}