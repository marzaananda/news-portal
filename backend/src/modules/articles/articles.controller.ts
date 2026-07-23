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
  NotFoundException,
  ForbiddenException,
  BadRequestException
} from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { CommentsService } from '../comments/comments.service'; // ✅ Import CommentsService
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { ArticleQueryDto } from './dto/article-query.dto';
import { CreateCommentDto } from '../comments/dto/create-comments.dto'; // ✅ Import CreateCommentDto
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('articles')
export class ArticlesController {
  constructor(
    private readonly articlesService: ArticlesService,
    private readonly commentsService: CommentsService, // ✅ Inject CommentsService
  ) {}

  // ============ PUBLIC ROUTES ============
  
  // PUBLIC: Lihat semua artikel (hanya yang PUBLISHED)
  @Public()
  @Get()
  async findAll(@Query() query: ArticleQueryDto) {
    query.status = 'PUBLISHED';
    return this.articlesService.findAll(query);
  }

  // PUBLIC: Lihat artikel by slug
  @Public()
  @Get('slug/:slug')
  async findBySlug(@Param('slug') slug: string) {
    return this.articlesService.findBySlug(slug);
  }

  // ============ EDITOR ROUTES (DILETAKKAN DI ATAS /:id) ============
  
  // EDITOR: Lihat artikel saya sendiri
  @Get('my/articles')
  @Roles(Role.EDITOR)
  async getMyArticles(
    @Request() req,
    @Query() query: ArticleQueryDto
  ) {
    console.log('=== GET MY ARTICLES ===');
    console.log('User:', req.user);
    console.log('User ID:', req.user?.id);
    console.log('User Role:', req.user?.role);
    console.log('Query:', query);
    console.log('=======================');
    
    return this.articlesService.getMyArticles(req.user.id, query);
  }

  // ============ ADMIN/EDITOR ROUTES ============
  
  // ADMIN/EDITOR: Lihat semua artikel (termasuk DRAFT)
  @Get('admin/all')
  @Roles(Role.ADMIN, Role.EDITOR)
  async findAllAdmin(@Query() query: ArticleQueryDto) {
    return this.articlesService.findAll(query);
  }

  // ============ COMMENTS ROUTES (NESTED) ============
  
  // ✅ NEW: GET /articles/:id/comments
  @Public()
  @Get(':id/comments')
  async getArticleComments(@Param('id') articleId: string) {
    return this.commentsService.getCommentsByArticle(articleId);
  }

  // ✅ NEW: POST /articles/:id/comments
  @Post(':id/comments')
  @HttpCode(HttpStatus.CREATED)
  async addComment(
    @Param('id') articleId: string,
    @Body() createCommentDto: CreateCommentDto,
    @Request() req,
  ) {
    // Pastikan articleId sesuai dengan yang di URL
    createCommentDto.articleId = articleId;
    return this.commentsService.create(createCommentDto, req.user.id);
  }

  // ✅ NEW: GET /articles/:id/comments/stats (Optional)
  @Public()
  @Get(':id/comments/stats')
  async getArticleCommentsStats(@Param('id') articleId: string) {
    return this.commentsService.getCommentsStatsByArticle(articleId);
  }

  // ============ PUBLIC DETAIL ROUTES (HARUS DI BAWAH ROUTE LAIN) ============
  
  // PUBLIC: Lihat artikel by ID
  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.articlesService.findOne(id);
  }

  // ============ CREATE, UPDATE, DELETE ============
  
  // ADMIN/EDITOR: Buat artikel baru
  @Post()
  @Roles(Role.ADMIN, Role.EDITOR)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createArticleDto: CreateArticleDto,
    @Request() req
  ) {
    return this.articlesService.create(createArticleDto, req.user.id);
  }

  // ADMIN/EDITOR: Update artikel
  @Put(':id')
  @Roles(Role.ADMIN, Role.EDITOR)
  async update(
    @Param('id') id: string,
    @Body() updateArticleDto: UpdateArticleDto,
    @Request() req
  ) {
    return this.articlesService.update(
      id, 
      updateArticleDto, 
      req.user.id, 
      req.user.role
    );
  }

  // ADMIN/EDITOR: Publish artikel
  @Patch(':id/publish')
  @Roles(Role.ADMIN, Role.EDITOR)
  async publish(
    @Param('id') id: string,
    @Request() req
  ) {
    return this.articlesService.publish(id, req.user.id, req.user.role);
  }

  // ADMIN/EDITOR: Archive artikel
  @Patch(':id/archive')
  @Roles(Role.ADMIN, Role.EDITOR)
  async archive(
    @Param('id') id: string,
    @Request() req
  ) {
    return this.articlesService.archive(id, req.user.id, req.user.role);
  }

  // ADMIN ONLY: Hapus artikel
  @Delete(':id')
  @Roles(Role.ADMIN)
  async remove(
    @Param('id') id: string,
    @Request() req
  ) {
    console.log('DELETE endpoint called with ID:', id);
    return this.articlesService.remove(id, req.user.id, req.user.role);
  }
}