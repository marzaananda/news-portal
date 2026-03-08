// src/modules/tags/tags.controller.ts
import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Put, 
  Param, 
  Delete, 
  HttpStatus,
  HttpCode,
  Query
} from '@nestjs/common';
import { TagsService } from './tags.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  // PUBLIC: Lihat semua tags
  @Public()
  @Get()
  async findAll() {
    return this.tagsService.findAll();
  }

  // PUBLIC: Lihat detail tag by ID
  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.tagsService.findOne(id);
  }

  // PUBLIC: Lihat tag by slug
  @Public()
  @Get('slug/:slug')
  async findBySlug(@Param('slug') slug: string) {
    return this.tagsService.findBySlug(slug);
  }

  // PUBLIC: Lihat popular tags
  @Public()
  @Get('stats/popular')
  async getPopularTags(@Query('limit') limit?: string) {
    const take = limit ? parseInt(limit) : 10;
    return this.tagsService.getPopularTags(take);
  }

  // ADMIN/EDITOR: Buat tag baru
  @Post()
  @Roles(Role.ADMIN, Role.EDITOR)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createTagDto: CreateTagDto) {
    return this.tagsService.create(createTagDto);
  }

  // ADMIN/EDITOR: Update tag
  @Put(':id')
  @Roles(Role.ADMIN, Role.EDITOR)
  async update(
    @Param('id') id: string,
    @Body() updateTagDto: UpdateTagDto
  ) {
    return this.tagsService.update(id, updateTagDto);
  }

  // ADMIN ONLY: Hapus tag
  @Delete(':id')
  @Roles(Role.ADMIN)
  async remove(@Param('id') id: string) {
    return this.tagsService.remove(id);
  }
}