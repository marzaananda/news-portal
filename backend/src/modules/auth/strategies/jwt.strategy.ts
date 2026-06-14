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
    console.log('=== JWT Strategy ===');
    console.log('Payload from token:', payload);
    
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

    console.log('User found in database:', user);

    if (!user || !user.isActive) {
      console.log('User not found or inactive');
      throw new UnauthorizedException('User not found or inactive');
    }

    console.log('Returning user from JWT Strategy:', user);
    console.log('========================');
    
    return user;
  }
}