// src/modules/auth/strategies/jwt.strategy.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'super-secret-key',
    });
  }

  async validate(payload: any) {
    console.log('=================================');
    console.log('🔍 JWT STRATEGY - VALIDATE');
    console.log('📦 Payload from token:', JSON.stringify(payload, null, 2));
    console.log('📦 Payload.role:', payload.role);

    if (!payload.sub) {
      console.log('❌ No sub in payload');
      throw new UnauthorizedException('Invalid token: no user ID');
    }

    // ✅ Ambil user dari database untuk role terbaru
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        name: true,
        username: true,
        role: true,
        avatar: true,
        isActive: true,
      },
    });

    console.log('👤 User from DB:', JSON.stringify(user, null, 2));

    if (!user) {
      console.log('❌ User not found in database');
      throw new UnauthorizedException('User not found');
    }

    if (!user.isActive) {
      console.log('❌ User is inactive');
      throw new UnauthorizedException('User account is deactivated');
    }

    // ✅ Return user dengan role dari database
    console.log('✅ Returning user with role:', user.role);
    console.log('=================================');
    
    return user;
  }
}