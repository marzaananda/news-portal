// src/modules/users/users.controller.ts
import {
  Controller,
  Get,
  Patch,
  Body,
  Request,
  Query,
  Param,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { Public } from '../../common/decorators/public.decorator';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  // ============ GET MY PROFILE ============
  @Get('me')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async getMyProfile(@Request() req) {
    const user = await this.usersService.getMyProfile(req.user.id);
    return {
      success: true,
      data: user,
    };
  }

  // ============ UPDATE PROFILE ============
  @Patch('profile')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async updateProfile(@Body() updateProfileDto: UpdateProfileDto, @Request() req) {
    const user = await this.usersService.updateProfile(req.user.id, updateProfileDto);
    return {
      success: true,
      message: 'Profile updated successfully',
      data: user,
    };
  }

  // ============ UPDATE ONLINE STATUS ============
  @Patch('online-status')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async updateOnlineStatus(@Body('isOnline') isOnline: boolean, @Request() req) {
    const user = await this.usersService.updateOnlineStatus(req.user.id, isOnline);
    return {
      success: true,
      message: `User is now ${isOnline ? 'online' : 'offline'}`,
      data: user,
    };
  }

  // ============ GET MY ONLINE STATUS ============
  @Get('online-status')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async getOnlineStatus(@Request() req) {
    const user = await this.usersService.getOnlineStatus(req.user.id);
    return {
      success: true,
      data: user,
    };
  }

  // ============ GET ONLINE USERS ============
  @Get('online')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async getOnlineUsers(@Query('limit') limit?: string) {
    const take = limit ? parseInt(limit) : 50;
    const users = await this.usersService.getOnlineUsers(take);
    return {
      success: true,
      data: users,
      total: users.length,
    };
  }

  // ============ PUBLIC: GET USER BY USERNAME ============
  @Public()
  @Get('@:username')
  async getUserByUsername(@Param('username') username: string) {
    const user = await this.usersService.findByUsername(username);
    return {
      success: true,
      data: user,
    };
  }
}