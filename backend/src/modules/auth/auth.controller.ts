// src/modules/auth/auth.controller.ts
import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { Public } from '../../common/decorators/public.decorator'; // Import Public decorator

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public() // ← TAMBAHKAN INI! Biar bisa diakses tanpa token
  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Public() // ← TAMBAHKAN INI JUGA! Biar bisa login tanpa token
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}