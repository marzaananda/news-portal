// src/modules/upload/upload.controller.ts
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
import { UploadService } from './upload.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { storageConfig, fileFilter, limits } from './upload.config';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  // Upload gambar artikel (ADMIN/EDITOR)
  @Post('article/:articleId')
  @Roles(Role.ADMIN, Role.EDITOR)
  @UseInterceptors(
    FileInterceptor('image', {
      storage: storageConfig,
      fileFilter: fileFilter,
      limits: limits,
    })
  )
  async uploadArticleImage(
    @UploadedFile() file: Express.Multer.File,
    @Param('articleId') articleId: string,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    return this.uploadService.uploadArticleImage(file, articleId);
  }

  // Upload avatar user (USER bisa upload sendiri)
  @Post('avatar')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: storageConfig,
      fileFilter: fileFilter,
      limits: limits,
    })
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
  // src/modules/upload/upload.controller.ts (tambahkan)
@Post('avatar/me')
@Roles(Role.USER, Role.EDITOR, Role.ADMIN)
@UseInterceptors(
  FileInterceptor('avatar', {
    storage: storageConfig,
    fileFilter: fileFilter,
    limits: limits,
  })
)
async uploadMyAvatar(
  @UploadedFile() file: Express.Multer.File,
  @Request() req,
) {
  console.log('=== UPLOAD MY AVATAR ===');
  
  if (!file) {
    throw new BadRequestException('No file uploaded');
  }
  
  return this.uploadService.uploadAvatar(file, req.user.id);
}
}
