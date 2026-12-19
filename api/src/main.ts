import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'
import { ValidationPipe } from '@nestjs/common';



/**
 * Điểm khởi chạy ứng dụng
 * Nhiệm vụ chính: Là điểm vào (entry point) đầu tiên của toàn bộ ứng dụng.
 * Chức năng: Gọi NestFactory để khởi tạo ứng dụng từ module gốc (AppModule) 
 * và gọi phương thức app.listen() để mở cổng (port) cho server bắt đầu hoạt động.
 */
// async function bootstrap(): Promise<void> {
//   const app = await NestFactory.create(AppModule);
//   await app.listen(process.env.PORT ?? 3000);
// }
// await bootstrap();  

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  
  const config = new DocumentBuilder()
    .setTitle('TopCV')
    .setDescription('API TOPCV')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        in: 'header',
      },
      'access-token',
    )
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, documentFactory, {
    swaggerOptions: {
      persistAuthorization: true,
    }
  });

  const PORT = 3000;
  await app.listen(PORT, () => {
    console.log(`App start with port ${PORT}`);
  })
}

await bootstrap();