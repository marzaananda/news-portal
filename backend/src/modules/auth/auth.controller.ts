// src/modules/auth/auth.controller.ts
import { Controller, Post, Body, HttpCode, HttpStatus, Request, UseGuards, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { Public } from '../../common/decorators/public.decorator';
import { SkipThrottle, Throttle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('register')
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // 5 request per menit
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // 10 request per menit
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    console.log('Login request:', loginDto);
    return this.authService.login(loginDto);
  }

  // TAMBAHKAN ENDPOINT LOGOUT
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Request() req) {
    // Di JWT stateless, sebenarnya tidak ada operasi di server
    // Tapi kita bisa kasih response sukses dan frontend akan hapus token
    
    // Opsional: Log aktivitas logout
    console.log(`User ${req.user.id} logged out at ${new Date().toISOString()}`);
    
    return {
      success: true,
      message: 'Logout successful',
      note: 'Please remove token from client storage'
    };
  }

  // TAMBAHKAN ENDPOINT UNTUK CEK TOKEN VALID
  @Get('check-token')
  async checkToken(@Request() req) {
    return {
      success: true,
      message: 'Token is valid',
      data: {
        user: {
          id: req.user.id,
          name: req.user.name,
          email: req.user.email,
          role: req.user.role
        }
      }
    };
  }
}