// backend/src/modules/upload/upload.controller.ts
import {
  Controller,
  Post,
  Param,
  UseInterceptors,
  UploadedFile,
  Request,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { UploadService } from './upload.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { storageConfig, fileFilter, limits } from './upload.config';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  // Upload gambar artikel (ADMIN / EDITOR pemilik artikel)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('article/:articleId')
  @Roles(Role.ADMIN, Role.EDITOR)
  @UseInterceptors(
    FileInterceptor('image', {
      storage: storageConfig,
      fileFilter,
      limits,
    }),
  )
  async uploadArticleImage(
    @UploadedFile() file: Express.Multer.File,
    @Param('articleId') articleId: string,
    @Request() req,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    return this.uploadService.uploadArticleImage(
      file,
      articleId,
      req.user.id,
      req.user.role,
    );
  }

  // Upload avatar user
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('avatar')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: storageConfig,
      fileFilter,
      limits,
    }),
  )
  async uploadAvatar(
    @UploadedFile() file: Express.Multer.File,
    @Request() req,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    return this.uploadService.uploadAvatar(file, req.user.id);
  }

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('avatar/me')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: storageConfig,
      fileFilter,
      limits,
    }),
  )
  async uploadMyAvatar(
    @UploadedFile() file: Express.Multer.File,
    @Request() req,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    return this.uploadService.uploadAvatar(file, req.user.id);
  }
}