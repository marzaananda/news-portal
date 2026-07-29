// backend/src/modules/notifications/notifications.controller.ts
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
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { UpdateNotificationStatusDto, MarkAllReadDto } from './dto/create-notification.dto';
import { JwtAuthGuard } from '../../common/guards/jwt.guard'; // ✅ Ganti ke JwtAuthGuard
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('notifications')
@UseGuards(JwtAuthGuard, RolesGuard) // ✅ Ganti ke JwtAuthGuard
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  // ✅ Get user notifications
  @Get()
  async getUserNotifications(@Req() req, @Query() query: any) {
    return this.notificationsService.getUserNotifications(req.user.id, query);
  }

  // ✅ Get unread count
  @Get('unread/count')
  async getUnreadCount(@Req() req) {
    return this.notificationsService.getUnreadCount(req.user.id);
  }

  // ✅ Mark as read
  @Put(':id/read')
  async markAsRead(@Param('id') id: string, @Req() req) {
    return this.notificationsService.markAsRead(id, req.user.id);
  }

  // ✅ Mark all as read
  @Put('read/all')
  async markAllAsRead(@Req() req) {
    return this.notificationsService.markAllAsRead(req.user.id);
  }

  // ✅ Archive notification
  @Put(':id/archive')
  async archive(@Param('id') id: string, @Req() req) {
    return this.notificationsService.archive(id, req.user.id);
  }

  // ✅ Delete notification
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id') id: string, @Req() req) {
    return this.notificationsService.delete(id, req.user.id);
  }

  // ✅ Admin only: Notify role request (triggered from user controller)
  @Post('role-request')
  @Roles(Role.ADMIN)
  async notifyRoleRequest(@Body('userId') userId: string, @Body('role') role: string) {
    return this.notificationsService.notifyRoleRequest(userId, role);
  }
}