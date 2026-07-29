// src/modules/users/users.module.ts
import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { NotificationsModule } from '../notification/notifications.module';
import { RoleRequestsController } from './role-requests.controller';
import { AdminUsersController } from './admin-users.controller';
@Module({
  imports: [PrismaModule, NotificationsModule], // ✅ Tambahkan
  controllers: [UsersController, RoleRequestsController, AdminUsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule { }