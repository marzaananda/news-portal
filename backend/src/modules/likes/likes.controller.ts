import {
    Controller,
    Post,
    Delete,
    Get,
    Param,
    Request,
    Query,
    HttpCode,
    HttpStatus
} from '@nestjs/common';
import { LikesService } from './likes.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('likes')
export class LikesController {
    constructor(private readonly likesService: LikesService) { }

    @Post('articles/:articleId')
    @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
    @HttpCode(HttpStatus.OK)
    async like(
        @Param('articleId') articleId: string,
        @Request() req
    ) {
        return this.likesService.like(articleId, req.user.id);
    }

    @Delete('articles/:articleId')
    @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
    @HttpCode(HttpStatus.OK)
    async unlike(
        @Param('articleId') articleId: string,
        @Request() req
    ) {
        return this.likesService.unlike(articleId, req.user.id);
    }

    @Get('articles/:articleId/status')
    @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
    async checkStatus(
        @Param('articleId') articleId: string,
        @Request() req
    ) {
        return this.likesService.checkLikeStatus(articleId, req.user.id);
    }

    // PUBLIC: Total likes artikel
    @Public()
    @Get('articles/:articleId/count')
    async getTotalLikes(@Param('articleId') articleId: string) {
        return this.likesService.getTotalLikes(articleId);
    }

    @Get('my')
    @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
    async getMyLikes(
        @Request() req,
        @Query('page') page?: number,
        @Query('limit') limit?: number
    ) {
        return this.likesService.getUserLikes(req.user.id, page, limit);
    }

    @Public()
    @Get('trending')
    async getTrending(@Query('limit') limit?: string) {
        console.log('=== TRENDING ENDPOINT HIT ===');
        console.log('Limit param:', limit);

        const take = limit ? parseInt(limit) : 10;
        console.log('Parsed limit:', take);

        return this.likesService.getTrendingByLikes(take);
    }
}