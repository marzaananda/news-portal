// src/modules/comments/comments.controller.ts
import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Put, 
  Param, 
  Delete,
  Query,
  Request,
  HttpCode,
  HttpStatus,
  Patch
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { UpdateCommentDto } from './dto/update-comments.dto';
import { CreateCommentDto } from './dto/create-comments.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  // PUBLIC: Lihat komentar artikel
  @Public()
  @Get('articles/:articleId/comments')
  async getArticleComments(
    @Param('articleId') articleId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number
  ) {
    return this.commentsService.findByArticle(articleId, page, limit);
  }

  // PUBLIC: Lihat detail komentar
  @Public()
  @Get('comments/:id')
  async findOne(@Param('id') id: string) {
    return this.commentsService.findOne(id);
  }

  // USER: Buat komentar baru
  @Post('articles/:articleId/comments')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Param('articleId') articleId: string,
    @Body() createCommentDto: CreateCommentDto,
    @Request() req
  ) {
    return this.commentsService.create(articleId, req.user.id, createCommentDto);
  }

  // USER: Update komentar sendiri
  @Put('comments/:id')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async update(
    @Param('id') id: string,
    @Body() updateCommentDto: UpdateCommentDto,
    @Request() req
  ) {
    return this.commentsService.update(id, req.user.id, req.user.role, updateCommentDto);
  }

  // ADMIN/EDITOR: Hapus komentar
  @Delete('comments/:id')
  @Roles(Role.ADMIN, Role.EDITOR)
  async remove(@Param('id') id: string, @Request() req) {
    return this.commentsService.remove(id, req.user.id, req.user.role);
  }

  // USER: Hapus komentar sendiri
  @Delete('my/comments/:id')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async removeMyComment(@Param('id') id: string, @Request() req) {
    return this.commentsService.remove(id, req.user.id, req.user.role);
  }

  // ADMIN/EDITOR: Moderasi komentar
  @Patch('comments/:id/moderate')
  @Roles(Role.ADMIN, Role.EDITOR)
  async moderate(
    @Param('id') id: string,
    @Body('isApproved') isApproved: boolean,
    @Request() req
  ) {
    return this.commentsService.moderate(id, isApproved, req.user.role);
  }

  // PUBLIC: Hitung komentar artikel
  @Public()
  @Get('articles/:articleId/comments/count')
  async getCommentCount(@Param('articleId') articleId: string) {
    return this.commentsService.getCommentCount(articleId);
  }
}