// backend/src/modules/comments/comments.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Req,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comments.dto';
import { UpdateCommentDto } from './dto/update-comments.dto';
import { UpdateCommentStatusDto } from './dto/update-comment-status.dto';
import { CommentQueryDto } from './dto/comment-query.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('comments')
export class CommentsController {
  constructor(private commentsService: CommentsService) {}

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createCommentDto: CreateCommentDto, @Req() req) {
    return this.commentsService.create(createCommentDto, req.user.id);
  }

  @Get()
  @Roles(Role.ADMIN, Role.EDITOR)
  async findAll(@Query() query: CommentQueryDto) {
    return this.commentsService.findAll(query);
  }

  @Get('stats')
  @Roles(Role.ADMIN, Role.EDITOR)
  async getStats() {
    return this.commentsService.getCommentsStats();
  }

  @Get('article/:articleId')
  @Public()
  async getCommentsByArticle(@Param('articleId') articleId: string) {
    return this.commentsService.getCommentsByArticle(articleId);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.EDITOR)
  async findOne(@Param('id') id: string) {
    return this.commentsService.findOne(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateCommentDto: UpdateCommentDto,
    @Req() req,
  ) {
    return this.commentsService.update(id, updateCommentDto, req.user.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: string, @Req() req) {
    return this.commentsService.remove(id, req.user.id);
  }

  @Put(':id/status')
  @Roles(Role.ADMIN)
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateCommentStatusDto,
  ) {
    return this.commentsService.updateStatus(id, dto.status);
  }
}