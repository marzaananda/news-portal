// src/modules/test-role/test-role.controller.ts
import { Controller, Get, Post, Put, Delete } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('test-role')
export class TestRoleController {
  
  // PUBLIC - Bisa diakses tanpa token
  @Public()
  @Get('public')
  getPublic() {
    return {
      message: 'Ini endpoint PUBLIC - bisa diakses siapa saja',
      note: 'Tidak perlu login'
    };
  }

  // PROTECTED - Butuh token (role apapun)
  @Get('protected')
  getProtected() {
    return {
      message: 'Ini endpoint PROTECTED - butuh login',
      note: 'Bisa diakses semua user yang sudah login'
    };
  }

  // USER ONLY - Hanya user dengan role USER
  @Roles(Role.USER)
  @Get('user-only')
  getUserOnly() {
    return {
      message: 'Ini endpoint USER ONLY',
      note: 'Hanya user dengan role USER yang bisa akses'
    };
  }

  // EDITOR ONLY - Hanya user dengan role EDITOR
  @Roles(Role.EDITOR)
  @Get('editor-only')
  getEditorOnly() {
    return {
      message: 'Ini endpoint EDITOR ONLY',
      note: 'Hanya user dengan role EDITOR yang bisa akses'
    };
  }

  // ADMIN ONLY - Hanya user dengan role ADMIN
  @Roles(Role.ADMIN)
  @Get('admin-only')
  getAdminOnly() {
    return {
      message: 'Ini endpoint ADMIN ONLY',
      note: 'Hanya user dengan role ADMIN yang bisa akses'
    };
  }

  // MULTI ROLE - Bisa diakses ADMIN dan EDITOR
  @Roles(Role.ADMIN, Role.EDITOR)
  @Post('manage')
  manage() {
    return {
      message: 'Ini endpoint untuk ADMIN dan EDITOR',
      note: 'USER biasa tidak bisa akses'
    };
  }
}