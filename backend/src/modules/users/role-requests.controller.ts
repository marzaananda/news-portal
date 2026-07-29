// src/modules/users/role-requests.controller.ts
import {
  Controller,
  Post,
  Put,
  Get,
  Param,
  Body,
  Request,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RoleRequestsController {
  constructor(private usersService: UsersService) {}

  // ============ USER: REQUEST ROLE ============
  @Post('request-role')
  @Roles(Role.USER, Role.EDITOR, Role.ADMIN)
  async requestRole(
    @Body('requestedRole') requestedRole: string,
    @Body('reason') reason: string,
    @Request() req,
  ) {
    console.log('📝 REQUEST ROLE - User from req:', JSON.stringify(req.user, null, 2));
    console.log('📝 REQUEST ROLE - User role:', req.user?.role);

    // ✅ Cek apakah user ada
    if (!req.user) {
      return {
        success: false,
        message: 'User not authenticated',
      };
    }

    // ✅ Cek apakah user memiliki role
    if (!req.user.role) {
      return {
        success: false,
        message: 'User role not found',
      };
    }

    const result = await this.usersService.requestRole(req.user.id, requestedRole, reason);
    return {
      success: true,
      message: 'Role request submitted successfully. Admin will review it.',
      data: result,
    };
  }

  // ============ ADMIN: GET PENDING ROLE REQUESTS ============
  @Get('role-requests/pending')
  @Roles(Role.ADMIN)
  async getPendingRoleRequests() {
    const users = await this.usersService.getPendingRoleRequests();
    return {
      success: true,
      data: users,
      total: users.length,
    };
  }

  // ============ ADMIN: APPROVE/REJECT ROLE REQUEST ============
  @Put(':id/role')
  @Roles(Role.ADMIN)
  async approveRoleRequest(
    @Param('id') id: string,
    @Body('role') role: string,
    @Body('approved') approved: boolean,
    @Body('adminNote') adminNote: string,
    @Request() req,
  ) {
    const user = await this.usersService.approveRoleRequest(
      id,
      req.user.id,
      role,
      approved,
      adminNote,
    );
    return {
      success: true,
      message: `User role ${approved ? 'updated to' : 'rejected for'} ${role}`,
      data: user,
    };
  }
}