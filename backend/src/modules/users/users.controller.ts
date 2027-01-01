// backend/src/modules/users/users.controller.ts
import {
  Controller,
  Get,
  Patch,
  Body,
  Request,
  Query,
  Param,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { Public } from '../../common/decorators/public.decorator';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateOnlineStatusDto } from './dto/update-online-status.dto';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async getMyProfile(@Request() req) {
    const user = await this.usersService.getMyProfile(req.user.id);
    return { success: true, data: user };
  }

  @Patch('profile')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async updateProfile(
    @Body() updateProfileDto: UpdateProfileDto,
    @Request() req,
  ) {
    const user = await this.usersService.updateProfile(
      req.user.id,
      updateProfileDto,
    );
    return {
      success: true,
      message: 'Profile updated successfully',
      data: user,
    };
  }

  @Patch('online-status')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async updateOnlineStatus(
    @Body() dto: UpdateOnlineStatusDto,
    @Request() req,
  ) {
    const user = await this.usersService.updateOnlineStatus(
      req.user.id,
      dto.isOnline,
    );
    return {
      success: true,
      message: `User is now ${dto.isOnline ? 'online' : 'offline'}`,
      data: user,
    };
  }

  @Get('online-status')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async getOnlineStatus(@Request() req) {
    const user = await this.usersService.getOnlineStatus(req.user.id);
    return { success: true, data: user };
  }

  @Get('online')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async getOnlineUsers(@Query('limit') limit?: string) {
    const parsed = parseInt(limit || '50', 10);
    const take = Math.min(100, Math.max(1, Number.isNaN(parsed) ? 50 : parsed));
    const users = await this.usersService.getOnlineUsers(take);
    return {
      success: true,
      data: users,
      total: users.length,
    };
  }

  @Public()
  @Get('@:username')
  async getUserByUsername(@Param('username') username: string) {
    const user = await this.usersService.findByUsername(username);
    return { success: true, data: user };
  }
}