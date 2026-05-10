// src/common/interceptors/sanitize.interceptor.ts
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class SanitizeInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // Sanitasi request body
    const request = context.switchToHttp().getRequest();
    if (request.body) {
      request.body = this.sanitizeObject(request.body);
    }
    
    // Sanitasi response
    return next.handle().pipe(
      map(data => this.sanitizeResponse(data))
    );
  }

  private sanitizeObject(obj: any): any {
    if (!obj || typeof obj !== 'object') return obj;
    
    const result = { ...obj };
    for (const key of Object.keys(result)) {
      if (typeof result[key] === 'string') {
        result[key] = result[key].replace(/<[^>]*>/g, '').trim();
      } else if (typeof result[key] === 'object') {
        result[key] = this.sanitizeObject(result[key]);
      }
    }
    return result;
  }

  private sanitizeResponse(data: any): any {
    // Jangan sanitasi error response
    if (data && data.statusCode && data.statusCode >= 400) {
      return data;
    }
    return this.sanitizeObject(data);
  }
}