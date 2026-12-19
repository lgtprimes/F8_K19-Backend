import { Injectable } from '@nestjs/common';

/**
 * Xử lý logic nghiệp vụ - Business Logic
 * Nhiệm vụ chính: Xử lý các nghiệp vụ cốt lõi của ứng dụng.
 * Chức năng: Sử dụng decorator @Injectable(). 
 * Đây là nơi viết code xử lý tính toán dữ liệu, thao tác với database hoặc gọi các API bên ngoài, 
 * sau đó trả kết quả về cho Controller.
 */
@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
}
