// src/modules/auth/auth.service.ts
import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { email, password, name, username, avatar, bio, location, website } = registerDto;

    // Cek apakah email atau username sudah terdaftar
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { username }
        ]
      }
    });

    if (existingUser) {
      if (existingUser.email === email) {
        throw new ConflictException('Email already registered');
      }
      if (existingUser.username === username) {
        throw new ConflictException('Username already taken');
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        username,  // ← TAMBAHKAN
        avatar: avatar || null,
        bio: bio || null,      // ← TAMBAHKAN
        location: location || null,  // ← TAMBAHKAN
        website: website || null,    // ← TAMBAHKAN
        role: 'USER',
        isOnline: true,  // ← SET ONLINE SAAT REGISTER
      },
      select: {
        id: true,
        email: true,
        name: true,
        username: true,  // ← TAMBAHKAN
        role: true,
        avatar: true,
        bio: true,       // ← TAMBAHKAN
        location: true,  // ← TAMBAHKAN
        website: true,   // ← TAMBAHKAN
        isOnline: true,  // ← TAMBAHKAN
        createdAt: true,
      },
    });

    // Generate token
    const token = this.generateToken(user);

    return {
      user,
      token,
    };
  }

// src/modules/auth/auth.service.ts - update login method

async login(loginDto: LoginDto) {
  const { emailOrUsername, password } = loginDto;

  // Hapus karakter @ jika ada (biar user bisa masukin @username)
  const cleanInput = emailOrUsername.replace(/^@/, '');

  // Cari user by email ATAU username
  const user = await this.prisma.user.findFirst({
    where: {
      OR: [
        { email: cleanInput },
        { username: cleanInput }
      ]
    }
  });

  if (!user) {
    throw new UnauthorizedException('Invalid email/username or password');
  }

  // Cek password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new UnauthorizedException('Invalid email/username or password');
  }

  // Cek apakah user aktif
  if (!user.isActive) {
    throw new UnauthorizedException('Account is inactive');
  }

  // Update status online
  await this.prisma.user.update({
    where: { id: user.id },
    data: { 
      isOnline: true,
      lastSeen: new Date()
    }
  });

  // Generate token
  const token = this.generateToken(user);

  // Remove password from response
  const { password: _, ...userWithoutPassword } = user;

  return {
    user: {
      ...userWithoutPassword,
      isOnline: true,
    },
    token,
  };
}

  private generateToken(user: any) {
    const payload = {
      sub: user.id,
      email: user.email,
      username: user.username,  // ← TAMBAHKAN username ke payload
      role: user.role,
    };

    return this.jwtService.sign(payload);
  }
}