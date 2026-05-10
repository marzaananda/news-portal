import { Injectable, CanActivate, ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class RateLimitGuard implements CanActivate {
  private requests = new Map<string, number[]>();
  private readonly limit = 100; // Request per window
  private readonly windowMs = 60000; // 1 menit

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const ip = request.ip || request.connection.remoteAddress;
    const now = Date.now();
    
    // Ambil history request dari IP ini
    let history = this.requests.get(ip) || [];
    
    // Filter request yang masih dalam window
    history = history.filter(timestamp => now - timestamp < this.windowMs);
    
    // Cek limit
    if (history.length >= this.limit) {
      throw new HttpException('Too Many Requests', HttpStatus.TOO_MANY_REQUESTS);
    }
    
    // Tambahkan request baru
    history.push(now);
    this.requests.set(ip, history);
    
    return true;
  }
}