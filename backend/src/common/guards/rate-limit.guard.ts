import { Injectable, CanActivate, ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class RateLimitGuard implements CanActivate {
  private requests = new Map<string, { timestamps: number[]; userId?: string }>();
  private readonly limits = {
    default: { limit: 100, windowMs: 60000 },
    auth: { limit: 5, windowMs: 60000 },
    strict: { limit: 10, windowMs: 3600000 },
  };

  constructor() {
    // Cleanup memory setiap jam
    setInterval(() => this.cleanup(), 3600000);
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const url = request.url;
    const ip = request.ip || request.connection.remoteAddress;
    const userId = request.user?.id;
    
    // Tentukan limit berdasarkan endpoint
    let limitConfig = this.limits.default;
    if (url.includes('/auth/login') || url.includes('/auth/register')) {
      limitConfig = this.limits.auth;
    } else if (url.includes('/admin')) {
      limitConfig = this.limits.strict;
    }
    
    // Skip untuk admin
    if (request.user?.role === 'ADMIN') {
      return true;
    }
    
    // Gunakan user ID jika ada, fallback ke IP
    const key = userId ? `user_${userId}` : `ip_${ip}`;
    const now = Date.now();
    
    let record = this.requests.get(key);
    if (!record) {
      record = { timestamps: [] };
      this.requests.set(key, record);
    }
    
    // Filter timestamps masih dalam window
    record.timestamps = record.timestamps.filter(
      ts => now - ts < limitConfig.windowMs
    );
    
    // Cek limit
    if (record.timestamps.length >= limitConfig.limit) {
      throw new HttpException('Too Many Requests', HttpStatus.TOO_MANY_REQUESTS);
    }
    
    record.timestamps.push(now);
    this.requests.set(key, record);
    
    return true;
  }

  private cleanup() {
    const now = Date.now();
    for (const [key, record] of this.requests.entries()) {
      const validTimestamps = record.timestamps.filter(
        ts => now - ts < 3600000 // Simpan data maximal 1 jam
      );
      if (validTimestamps.length === 0) {
        this.requests.delete(key);
      } else {
        record.timestamps = validTimestamps;
        this.requests.set(key, record);
      }
    }
  }
}