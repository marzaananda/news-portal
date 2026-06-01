// src/modules/users/users.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async updateOnlineStatus(userId: string, isOnline: boolean) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { 
        isOnline: isOnline,
        lastSeen: isOnline ? null : new Date()
      }
    });

    return user;
  }

  async getProfileByUsername(username: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        bio: true,
        location: true,
        website: true,
        role: true,
        isOnline: true,
        lastSeen: true,
        createdAt: true,
      }
    });

    if (!user) {
      throw new NotFoundException(`User @${username} not found`);
    }

    return user;
  }
}