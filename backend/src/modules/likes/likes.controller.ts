// src/modules/likes/likes.controller.ts
import {
  Controller,
  Post,
  Delete,
  Get,
  Param,
  Request,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { LikesService } from './likes.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { Public } from '../../common/decorators/public.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

@Controller('likes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LikesController {
  constructor(private likesService: LikesService) {}

  // ============ LIKE ARTIKEL ============
  @Post('article/:articleId')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async likeArticle(@Param('articleId') articleId: string, @Request() req) {
    return this.likesService.like(articleId, req.user.id);
  }

  // ============ UNLIKE ARTIKEL ============
  @Delete('article/:articleId')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async unlikeArticle(@Param('articleId') articleId: string, @Request() req) {
    return this.likesService.unlike(articleId, req.user.id);
  }

  // ============ CEK STATUS LIKE ARTIKEL ============
  @Get('article/:articleId/status')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async checkArticleLikeStatus(@Param('articleId') articleId: string, @Request() req) {
    return this.likesService.checkLikeStatus(articleId, req.user.id);
  }

  // ============ TOTAL LIKES ARTIKEL (PUBLIC) ============
  @Public()
  @Get('article/:articleId/total')
  async getTotalArticleLikes(@Param('articleId') articleId: string) {
    return this.likesService.getTotalLikes(articleId);
  }

  // ============ ✅ LIKE COMMENT ============
  @Post('comment/:commentId')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async likeComment(@Param('commentId') commentId: string, @Request() req) {
    return this.likesService.likeComment(commentId, req.user.id);
  }

  // ============ ✅ UNLIKE COMMENT ============
  @Delete('comment/:commentId')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async unlikeComment(@Param('commentId') commentId: string, @Request() req) {
    return this.likesService.unlikeComment(commentId, req.user.id);
  }

  // ============ ✅ CEK STATUS LIKE COMMENT ============
  @Get('comment/:commentId/status')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async checkCommentLikeStatus(@Param('commentId') commentId: string, @Request() req) {
    return this.likesService.checkCommentLikeStatus(commentId, req.user.id);
  }

  // ============ ✅ TOTAL LIKES COMMENT (PUBLIC) ============
  @Public()
  @Get('comment/:commentId/total')
  async getTotalCommentLikes(@Param('commentId') commentId: string) {
    return this.likesService.getTotalCommentLikes(commentId);
  }

  // ============ GET USER LIKES ============
  @Get('me')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async getUserLikes(
    @Request() req,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = page ? parseInt(page) : 1;
    const limitNum = limit ? parseInt(limit) : 10;
    return this.likesService.getUserLikes(req.user.id, pageNum, limitNum);
  }

  // ============ TRENDING ARTIKEL (PUBLIC) ============
  @Public()
  @Get('trending')
  async getTrending(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit) : 10;
    return this.likesService.getTrendingByLikes(limitNum);
  }
}