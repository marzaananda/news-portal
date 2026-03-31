import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Put, 
  Param, 
  Delete,
  Request,
  HttpCode,
  HttpStatus
} from '@nestjs/common';
import { SeoService } from './seo.service';
import { CreateSeoDto } from './dto/create-seo.dto';
import { UpdateSeoDto } from './dto/update-seo.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('seo')
export class SeoController {
  constructor(private readonly seoService: SeoService) {}

  // PUBLIC: Get SEO by article slug (untuk frontend)
  @Public()
  @Get('article/:articleId')
  async findByArticleId(@Param('articleId') articleId: string) {
    return this.seoService.findByArticleId(articleId);
  }

  // PUBLIC: Get SEO by ID
  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.seoService.findOne(id);
  }

  // ADMIN/EDITOR: Buat SEO untuk artikel
  @Post()
  @Roles(Role.ADMIN, Role.EDITOR)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createSeoDto: CreateSeoDto) {
    return this.seoService.create(createSeoDto);
  }

  // ADMIN/EDITOR: Update SEO
  @Put(':id')
  @Roles(Role.ADMIN, Role.EDITOR)
  async update(
    @Param('id') id: string,
    @Body() updateSeoDto: UpdateSeoDto
  ) {
    return this.seoService.update(id, updateSeoDto);
  }

  // ADMIN ONLY: Generate SEO untuk semua artikel
  @Post('generate-missing')
  @Roles(Role.ADMIN)
  async generateMissing() {
    return this.seoService.generateMissingSeo();
  }

  // ADMIN ONLY: Hapus SEO
  @Delete(':id')
  @Roles(Role.ADMIN)
  async remove(@Param('id') id: string) {
    return this.seoService.remove(id);
  }
}