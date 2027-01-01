// backend/src/modules/users/role-requests.controller.ts
import {
  Controller,
  Post,
  Put,
  Get,
  Param,
  Body,
  Request,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { UsersService } from './users.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { RequestRoleDto } from './dto/request-role.dto';
import { ApproveRoleRequestDto } from './dto/approve-role-request.dto';

@Controller('users')
export class RoleRequestsController {
  constructor(private usersService: UsersService) {}

  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @Post('request-role')
  @Roles(Role.USER)
  async requestRole(@Body() dto: RequestRoleDto, @Request() req) {
    const result = await this.usersService.requestRole(
      req.user.id,
      dto.requestedRole,
      dto.reason,
    );
    return {
      success: true,
      message: 'Role request submitted successfully. Admin will review it.',
      data: result,
    };
  }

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

  @Put(':id/role')
  @Roles(Role.ADMIN)
  async approveRoleRequest(
    @Param('id') id: string,
    @Body() dto: ApproveRoleRequestDto,
    @Request() req,
  ) {
    return this.usersService.approveRoleRequest(
      id,
      req.user.id,
      dto.role,
      dto.approved,
      dto.adminNote || '',
    );
  }
}