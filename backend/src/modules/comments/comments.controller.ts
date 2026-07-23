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
  UseGuards,
  Req,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comments.dto';
import { UpdateCommentDto } from './dto/update-comments.dto';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/enums/role.enum'; // ✅ Import Role enum

@Controller('comments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CommentsController {
  constructor(private commentsService: CommentsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createCommentDto: CreateCommentDto, @Req() req) {
    return this.commentsService.create(createCommentDto, req.user.id);
  }

  @Get()
  @Roles(Role.ADMIN, Role.EDITOR) // ✅ Gunakan enum
  async findAll(@Query() query: any) {
    return this.commentsService.findAll(query);
  }

  @Get('stats')
  @Roles(Role.ADMIN, Role.EDITOR) // ✅ Gunakan enum
  async getStats() {
    return this.commentsService.getCommentsStats();
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.EDITOR) // ✅ Gunakan enum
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
  @Roles(Role.ADMIN) // ✅ Gunakan enum
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.commentsService.updateStatus(id, status);
  }

  @Get('article/:articleId')
  @Public()
  async getCommentsByArticle(@Param('articleId') articleId: string) {
    return this.commentsService.getCommentsByArticle(articleId);
  }
}