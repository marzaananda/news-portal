// src/modules/report/report-category.controller.ts
import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Public } from '../../common/decorators/public.decorator';

@Controller('report-categories')
export class ReportCategoryController {
  constructor(private prisma: PrismaService) {}

  @Public()
  @Get()
  async getCategories() {
    const categories = await this.prisma.reportCategory.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        description: true,
      }
    });

    return {
      success: true,
      data: categories
    };
  }
}