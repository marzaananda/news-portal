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
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { ArticleQueryDto } from './dto/article-query.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {} 
  @Public()
  @Get()
  async findAll(@Query() query: ArticleQueryDto) {
    query.status = 'PUBLISHED';
    return this.articlesService.findAll(query);
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.articlesService.findOne(id);
  }

  @Public()
  @Get('slug/:slug')
  async findBySlug(@Param('slug') slug: string) {
    return this.articlesService.findBySlug(slug);
  }

  @Get('admin/all')
  @Roles(Role.ADMIN, Role.EDITOR)
  async findAllAdmin(@Query() query: ArticleQueryDto) {
    return this.articlesService.findAll(query);
  }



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

  @Post()
  @Roles(Role.ADMIN, Role.EDITOR)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createArticleDto: CreateArticleDto,
    @Request() req
  ) {
    return this.articlesService.create(createArticleDto, req.user.id);
  }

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

  @Patch(':id/publish')
  @Roles(Role.ADMIN, Role.EDITOR)
  async publish(
    @Param('id') id: string,
    @Request() req
  ) {
    return this.articlesService.publish(id, req.user.id, req.user.role);
  }

  @Patch(':id/archive')
  @Roles(Role.ADMIN, Role.EDITOR)
  async archive(
    @Param('id') id: string,
    @Request() req
  ) {
    return this.articlesService.archive(id, req.user.id, req.user.role);
  }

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