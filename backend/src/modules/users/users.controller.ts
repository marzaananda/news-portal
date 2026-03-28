import { Controller, Put, Param, Body, Request, Get } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { UpdateRoleDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
  constructor(private prisma: PrismaService) {}

  @Put(':id/role')
  @Roles(Role.ADMIN)
  async updateUserRole(
    @Param('id') id: string,
    @Body('role') role: Role,
    @Request() req
  ) {
    const userToUpdate = await this.prisma.user.findUnique({
      where: { id }
    });

    if (!userToUpdate) {
      return {
        success: false,
        message: 'User not found'
      };
    }

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        updatedAt: true
      }
    });

    return {
      success: true,
      message: `User role updated to ${role}`,
      data: updatedUser,
      note: 'User needs to login again to get new token with updated role'
    };
  }

  @Get()
  @Roles(Role.ADMIN)
  async getAllUsers() {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true
      }
    });

    return {
      success: true,
      data: users
    };
  }
}