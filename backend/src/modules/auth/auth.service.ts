// backend/src/modules/auth/auth.service.ts
import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHash, timingSafeEqual } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

const SAFE_USER_SELECT = {
  id: true,
  email: true,
  name: true,
  username: true,
  role: true,
  avatar: true,
  bio: true,
  location: true,
  website: true,
  isOnline: true,
  createdAt: true,
};

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  private getRequiredSecret(
    envKey: 'JWT_SECRET' | 'JWT_REFRESH_SECRET',
  ): string {
    const secret = process.env[envKey];
    if (!secret || secret.length < 16) {
      throw new InternalServerErrorException(
        `Server misconfiguration: ${envKey} is missing or too short`,
      );
    }
    return secret;
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private isTokenMatch(plainToken: string, storedHash: string | null): boolean {
    if (!storedHash) return false;
    const incomingHash = this.hashToken(plainToken);
    const a = Buffer.from(incomingHash, 'utf8');
    const b = Buffer.from(storedHash, 'utf8');
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  }

  async register(registerDto: RegisterDto) {
    const { password, name, avatar, bio, location, website } = registerDto;
    const email = registerDto.email.trim().toLowerCase();
    const username = registerDto.username.trim().toLowerCase();

    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: email, mode: 'insensitive' } },
          { username: { equals: username, mode: 'insensitive' } },
        ],
      },
      select: { email: true, username: true },
    });

    if (existingUser) {
      if (existingUser.email.toLowerCase() === email) {
        throw new ConflictException('Email already registered');
      }
      throw new ConflictException('Username already taken');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name.trim(),
        username,
        avatar: avatar || null,
        bio: bio || null,
        location: location || null,
        website: website || null,
        role: 'USER',
        isOnline: true,
      },
      select: SAFE_USER_SELECT,
    });

    const { accessToken, refreshToken } = await this.generateTokens(
      user.id,
      user.email,
      user.role,
    );

    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: this.hashToken(refreshToken) },
    });

    return { user, accessToken, refreshToken };
  }

  async login(loginDto: LoginDto) {
    const { emailOrUsername, password } = loginDto;
    const cleanInput = emailOrUsername.trim().replace(/^@/, '');

    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: cleanInput, mode: 'insensitive' } },
          { username: { equals: cleanInput, mode: 'insensitive' } },
        ],
      },
      select: {
        ...SAFE_USER_SELECT,
        password: true,
        isActive: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is inactive');
    }

    const { accessToken, refreshToken } = await this.generateTokens(
      user.id,
      user.email,
      user.role,
    );

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isOnline: true,
        lastSeen: new Date(),
        refreshToken: this.hashToken(refreshToken),
      },
    });

    const { password: _pwd, isActive: _active, ...safeUser } = user;

    return {
      user: { ...safeUser, isOnline: true },
      accessToken,
      refreshToken,
    };
  }

  async refreshTokens(refreshTokenDto: RefreshTokenDto) {
    const { refreshToken } = refreshTokenDto;

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token required');
    }

    let payload: { sub: string };
    try {
      payload = this.jwtService.verify(refreshToken, {
        secret: this.getRequiredSecret('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        refreshToken: true,
      },
    });

    if (!user || !this.isTokenMatch(refreshToken, user.refreshToken)) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (!user.isActive) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { refreshToken: null, isOnline: false },
      });
      throw new UnauthorizedException('Account is inactive');
    }

    const { accessToken, refreshToken: newRefreshToken } =
      await this.generateTokens(user.id, user.email, user.role);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: this.hashToken(newRefreshToken) },
    });

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        refreshToken: null,
        isOnline: false,
        lastSeen: new Date(),
      },
    });

    return { success: true, message: 'Logged out successfully' };
  }

  async logoutAllDevices(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null, isOnline: false, lastSeen: new Date() },
    });

    return { success: true, message: 'Logged out from all devices' };
  }

  private async generateTokens(userId: string, email: string, role: string) {
    const payload = { sub: userId, email, role };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.getRequiredSecret('JWT_SECRET'),
      expiresIn: '15m',
    });

    const refreshToken = this.jwtService.sign(
      { sub: userId },
      {
        secret: this.getRequiredSecret('JWT_REFRESH_SECRET'),
        expiresIn: '7d',
      },
    );

    return { accessToken, refreshToken };
  }
  async getSession(accessToken?: string, refreshToken?: string) {
    // 1. Cek access token jika ada
    if (accessToken) {
      const accessSecret = this.getRequiredSecret('JWT_SECRET');
      try {
        const payload = this.jwtService.verify<{ sub?: string }>(accessToken, {
          secret: accessSecret,
          algorithms: ['HS256'],
        });

        if (payload?.sub) {
          const user = await this.prisma.user.findUnique({
            where: { id: payload.sub },
            select: { ...SAFE_USER_SELECT, isActive: true },
          });

          if (user && user.isActive) {
            const { isActive: _active, ...safeUser } = user;
            return {
              authenticated: true,
              needsRefresh: false,
              shouldClearCookies: false,
              user: safeUser,
            };
          }
        }
      } catch {
        // Access token expired/invalid — lanjut cek refresh token di bawah
      }
    }

    // 2. Cek apakah refresh token masih valid (untuk silent refresh di frontend)
    if (refreshToken) {
      const refreshSecret = this.getRequiredSecret('JWT_REFRESH_SECRET');
      try {
        const payload = this.jwtService.verify<{ sub?: string }>(refreshToken, {
          secret: refreshSecret,
          algorithms: ['HS256'],
        });

        if (payload?.sub) {
          const user = await this.prisma.user.findUnique({
            where: { id: payload.sub },
            select: { id: true, isActive: true, refreshToken: true },
          });

          if (
            user &&
            user.isActive &&
            this.isTokenMatch(refreshToken, user.refreshToken)
          ) {
            return {
              authenticated: false,
              needsRefresh: true,
              shouldClearCookies: false,
              user: null,
            };
          }
        }
      } catch {
        // Refresh token expired/invalid — bersihkan cookie usang
      }
    }

    return {
      authenticated: false,
      needsRefresh: false,
      shouldClearCookies: Boolean(accessToken || refreshToken),
      user: null,
    };
  }
}