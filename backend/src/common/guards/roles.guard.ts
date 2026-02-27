// src/common/guards/roles.guard.ts
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { Role } from '../enums/role.enum';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Dapatkan roles yang required dari decorator
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Jika tidak ada role yang di-require, izinkan akses
    if (!requiredRoles) {
      return true;
    }

    // Dapatkan user dari request (hasil JWT Guard)
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Jika user tidak ada (seharusnya sudah di-handle JWT Guard)
    if (!user) {
      throw new ForbiddenException('User not found');
    }

    console.log('User role:', user.role); // Untuk debugging
    console.log('Required roles:', requiredRoles); // Untuk debugging

    // Cek apakah user memiliki role yang diperlukan
    const hasRequiredRole = requiredRoles.some((role) => user.role === role);

    if (!hasRequiredRole) {
      throw new ForbiddenException(
        `Access denied. Required roles: ${requiredRoles.join(', ')}. Your role: ${user.role}`,
      );
    }

    return true;
  }
}