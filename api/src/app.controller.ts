import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

/**
 * Xử lý Request từ Client
 * Nhiệm vụ chính: Định nghĩa routing và tiếp nhận các HTTP Request.
 * Chức năng: Sử dụng các decorator như @Controller, @Get, @Post 
 * để tạo ra các endpoint. 
 * Controller có nhiệm vụ nhận yêu cầu từ client, 
 * gọi các Service để xử lý, và trả về kết quả phản hồi (response).
 */

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
