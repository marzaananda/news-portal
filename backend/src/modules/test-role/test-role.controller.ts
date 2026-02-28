// src/modules/test-role/test-role.controller.ts (update)
import { Controller, Get, Post, Put, Delete } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('test-role')
export class TestRoleController {
  
  // ========== PUBLIC ENDPOINTS ==========
  @Public()
  @Get('public')
  testPublic() {
    return {
      endpoint: 'PUBLIC GET',
      message: 'Ini endpoint PUBLIC - bisa diakses SIAPAPUN tanpa token',
      expected: '✅ 200 OK'
    };
  }

  // ========== PROTECTED ENDPOINTS (Butuh token, role apapun) ==========
  @Get('protected')
  testProtected() {
    return {
      endpoint: 'PROTECTED GET',
      message: 'Ini endpoint PROTECTED - butuh TOKEN (role apapun)',
      expected: '✅ 200 OK (dengan token valid)',
      yourRole: 'role dari token'
    };
  }

  @Post('protected')
  testProtectedPost() {
    return {
      endpoint: 'PROTECTED POST',
      message: 'Ini endpoint PROTECTED POST - butuh TOKEN',
      expected: '✅ 200 OK'
    };
  }

  // ========== ROLE-SPECIFIC ENDPOINTS ==========
  @Roles(Role.USER)
  @Get('user-only')
  testUserOnly() {
    return {
      endpoint: 'USER ONLY',
      message: 'Hanya USER yang bisa akses',
      expected: '✅ 200 OK (jika role USER)',
      note: 'ADMIN dan EDITOR juga bisa akses (karena role hierarki? Tergantung implementasi)'
    };
  }

  @Roles(Role.EDITOR)
  @Get('editor-only')
  testEditorOnly() {
    return {
      endpoint: 'EDITOR ONLY',
      message: 'Hanya EDITOR yang bisa akses',
      expected: '✅ 200 OK (jika role EDITOR)',
      note: 'ADMIN biasanya juga bisa akses (tergantung kebijakan)'
    };
  }

  @Roles(Role.ADMIN)
  @Get('admin-only')
  testAdminOnly() {
    return {
      endpoint: 'ADMIN ONLY',
      message: 'Hanya ADMIN yang bisa akses',
      expected: '✅ 200 OK (jika role ADMIN)'
    };
  }

  @Roles(Role.ADMIN, Role.EDITOR)
  @Get('admin-editor')
  testAdminEditor() {
    return {
      endpoint: 'ADMIN & EDITOR',
      message: 'ADMIN dan EDITOR bisa akses',
      expected: '✅ 200 OK (jika role ADMIN atau EDITOR)',
      note: 'USER tidak bisa akses'
    };
  }

  // ========== TEST DENGAN METHOD BERBEDA ==========
  @Roles(Role.ADMIN)
  @Post('admin-post')
  testAdminPost() {
    return {
      endpoint: 'ADMIN POST',
      message: 'Hanya ADMIN yang bisa POST',
      expected: '✅ 200 OK'
    };
  }

  @Roles(Role.EDITOR)
  @Put('editor-put')
  testEditorPut() {
    return {
      endpoint: 'EDITOR PUT',
      message: 'Hanya EDITOR yang bisa PUT',
      expected: '✅ 200 OK'
    };
  }

  @Roles(Role.ADMIN)
  @Delete('admin-delete')
  testAdminDelete() {
    return {
      endpoint: 'ADMIN DELETE',
      message: 'Hanya ADMIN yang bisa DELETE',
      expected: '✅ 200 OK'
    };
  }
}