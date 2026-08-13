// backend/src/modules/tags/tags.controller.ts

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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TagsService } from './tags.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { Public } from '../../common/decorators/public.decorator';

@Controller('tags')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TagsController {
  constructor(private tagsService: TagsService) {}

  @Post()
  @Roles(Role.ADMIN, Role.EDITOR)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createTagDto: CreateTagDto) {
    return this.tagsService.create(createTagDto);
  }

  @Get()
  @Roles(Role.ADMIN, Role.EDITOR)
  async findAll() {
    return this.tagsService.findAll();
  }

  // ✅ TAMBAHKAN ENDPOINT INI
  @Get('chart-data')
  @Roles(Role.ADMIN, Role.EDITOR)
  async getTagsChartData(@Query('months') months?: string) {
    const monthsNum = months ? parseInt(months) : 6;
    const result = await this.tagsService.getTagsChartData(monthsNum);
    return {
      success: true,
      data: result,
    };
  }

  // ✅ TAMBAHKAN ENDPOINT INI (Tags Usage)
  @Get('usage')
  @Roles(Role.ADMIN, Role.EDITOR)
  async getTagsUsage(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit) : 10;
    return this.tagsService.getTagsUsage(limitNum);
  }

  @Public()
  @Get('public')
  async getPublicTags() {
    const result = await this.tagsService.findAll();
    return result;
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.EDITOR)
  async findOne(@Param('id') id: string) {
    return this.tagsService.findOne(id);
  }

  @Get('slug/:slug')
  @Public()
  async findBySlug(@Param('slug') slug: string) {
    return this.tagsService.findBySlug(slug);
  }

  @Put(':id')
  @Roles(Role.ADMIN, Role.EDITOR)
  async update(@Param('id') id: string, @Body() updateTagDto: UpdateTagDto) {
    return this.tagsService.update(id, updateTagDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: string) {
    return this.tagsService.remove(id);
  }
}