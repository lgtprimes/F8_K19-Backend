import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';


// Transform Interceptor NESTJS 
export interface Response<T> {
    statusCode: number;
    message: string;
    data: T;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    const statusCode = context.switchToHttp().getResponse().statusCode;
    return next.handle().pipe(map(data => ({ 
        statusCode,
        message: 'Thành công',
        data: data ?? null
    })));
  }
}
/**
 * Interceptor này chịu trách nhiệm:
 * Tự động bọc toàn bộ dữ liệu trả về từ các Controller theo chuẩn chung: 
 * { statusCode, message, data } trước khi gửi về cho Client.
 */