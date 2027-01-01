// backend/src/modules/upload/upload.service.ts
import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as fs from 'fs';
import * as path from 'path';
import { detectImageSignature } from './utils/file-signature.util';

const UPLOADS_ROOT = path.resolve(process.cwd(), 'uploads');

@Injectable()
export class UploadService {
  constructor(private prisma: PrismaService) {}

  private assertValidImageFile(file: Express.Multer.File) {
    if (!file?.path) {
      throw new BadRequestException('No file uploaded');
    }

    const detectedType = detectImageSignature(file.path);
    if (!detectedType) {
      this.deleteFile(file.path);
      throw new BadRequestException(
        'Invalid file content. Only genuine JPEG, PNG, WebP, or GIF images are allowed.',
      );
    }
  }

  async uploadArticleImage(
    file: Express.Multer.File,
    articleId: string,
    userId: string,
    userRole: string,
  ) {
    this.assertValidImageFile(file);

    const article = await this.prisma.article.findUnique({
      where: { id: articleId },
      select: { id: true, authorId: true, featuredImage: true },
    });

    if (!article) {
      this.deleteFile(file.path);
      throw new NotFoundException(`Article with ID ${articleId} not found`);
    }

    if (userRole !== 'ADMIN' && article.authorId !== userId) {
      this.deleteFile(file.path);
      throw new ForbiddenException(
        'You do not have permission to update this article image',
      );
    }

    const imagePath = file.path.replace(/\\/g, '/');

    try {
      const updatedArticle = await this.prisma.article.update({
        where: { id: articleId },
        data: { featuredImage: imagePath },
        select: {
          id: true,
          title: true,
          slug: true,
          featuredImage: true,
          updatedAt: true,
        },
      });

      if (article.featuredImage && article.featuredImage !== imagePath) {
        this.deleteFile(article.featuredImage);
      }

      return {
        success: true,
        message: 'Image uploaded successfully',
        data: {
          imageUrl: imagePath,
          article: updatedArticle,
        },
      };
    } catch (error) {
      this.deleteFile(file.path);
      throw error;
    }
  }

  async uploadAvatar(file: Express.Multer.File, userId: string) {
    this.assertValidImageFile(file);

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, avatar: true },
    });

    if (!user) {
      this.deleteFile(file.path);
      throw new NotFoundException('User not found');
    }

    const imagePath = file.path.replace(/\\/g, '/');

    try {
      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: { avatar: imagePath },
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
        },
      });

      if (user.avatar && user.avatar !== imagePath) {
        this.deleteFile(user.avatar);
      }

      return {
        success: true,
        message: 'Avatar uploaded successfully',
        data: updatedUser,
      };
    } catch (error) {
      this.deleteFile(file.path);
      throw error;
    }
  }

  private deleteFile(filePath: string) {
    try {
      if (!filePath || /^https?:\/\//i.test(filePath)) return;

      const normalized = filePath.replace(/^\/+/, '');
      const fullPath = path.resolve(process.cwd(), normalized);

      // Proteksi Path Traversal: tolak penghapusan file di luar folder uploads/
      if (!fullPath.startsWith(UPLOADS_ROOT + path.sep)) {
        return;
      }

      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    } catch (error) {
      console.error('Failed to delete file:', error);
    }
  }
}