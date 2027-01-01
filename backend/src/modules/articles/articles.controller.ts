// backend/src/modules/articles/articles.controller.ts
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
  Patch,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ArticlesService } from './articles.service';
import { CommentsService } from '../comments/comments.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { ArticleQueryDto } from './dto/article-query.dto';
import { CreateCommentDto } from '../comments/dto/create-comments.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('articles')
export class ArticlesController {
  constructor(
    private readonly articlesService: ArticlesService,
    private readonly commentsService: CommentsService,
  ) {}

  // ============ PUBLIC ROUTES ============

  @Public()
  @Get()
  async findAll(@Query() query: ArticleQueryDto) {
    query.status = 'PUBLISHED';
    return this.articlesService.findAll(query);
  }

  @Public()
  @Get('slug/:slug')
  async findBySlug(@Param('slug') slug: string) {
    return this.articlesService.findBySlug(slug);
  }

  // ============ EDITOR & ADMIN LIST ROUTES (DI ATAS /:id) ============

  @Get('my/articles')
  @Roles(Role.EDITOR, Role.ADMIN)
  async getMyArticles(@Request() req, @Query() query: ArticleQueryDto) {
    return this.articlesService.getMyArticles(req.user.id, query);
  }

  @Get('admin/all')
  @Roles(Role.ADMIN, Role.EDITOR)
  async findAllAdmin(@Query() query: ArticleQueryDto, @Request() req) {
    // Cegah Editor melihat DRAFT milik penulis lain
    if (req.user.role !== Role.ADMIN) {
      query.authorId = req.user.id;
    }
    return this.articlesService.findAll(query);
  }

  // ============ COMMENTS ROUTES (NESTED) ============

  @Public()
  @Get(':id/comments')
  async getArticleComments(@Param('id') articleId: string) {
    return this.commentsService.getCommentsByArticle(articleId);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post(':id/comments')
  @HttpCode(HttpStatus.CREATED)
  async addComment(
    @Param('id') articleId: string,
    @Body() createCommentDto: CreateCommentDto,
    @Request() req,
  ) {
    createCommentDto.articleId = articleId;
    return this.commentsService.create(createCommentDto, req.user.id);
  }

  @Public()
  @Get(':id/comments/stats')
  async getArticleCommentsStats(@Param('id') articleId: string) {
    return this.commentsService.getCommentsStatsByArticle(articleId);
  }

  // ============ DETAIL BY ID (KHUSUS ADMIN/EDITOR) ============

  @Get(':id')
  @Roles(Role.ADMIN, Role.EDITOR)
  async findOne(@Param('id') id: string, @Request() req) {
    return this.articlesService.findOne(id, req.user.id, req.user.role);
  }

  // ============ CREATE, UPDATE, DELETE ============

  @Post()
  @Roles(Role.ADMIN, Role.EDITOR)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createArticleDto: CreateArticleDto, @Request() req) {
    return this.articlesService.create(
      createArticleDto,
      req.user.id,
      req.user.role,
    );
  }

  @Put(':id')
  @Roles(Role.ADMIN, Role.EDITOR)
  async update(
    @Param('id') id: string,
    @Body() updateArticleDto: UpdateArticleDto,
    @Request() req,
  ) {
    return this.articlesService.update(
      id,
      updateArticleDto,
      req.user.id,
      req.user.role,
    );
  }

  @Patch(':id/publish')
  @Roles(Role.ADMIN, Role.EDITOR)
  async publish(@Param('id') id: string, @Request() req) {
    return this.articlesService.publish(id, req.user.id, req.user.role);
  }

  @Patch(':id/archive')
  @Roles(Role.ADMIN, Role.EDITOR)
  async archive(@Param('id') id: string, @Request() req) {
    return this.articlesService.archive(id, req.user.id, req.user.role);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  async remove(@Param('id') id: string, @Request() req) {
    return this.articlesService.remove(id, req.user.id, req.user.role);
  }
}