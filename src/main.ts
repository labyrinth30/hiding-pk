import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // [중요] 응답 나갈 때 DTO 변환(직렬화)을 자동으로 수행하게 설정
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  // 파이프 설정 (선택사항)
  app.useGlobalPipes(new ValidationPipe({ transform: true }));

  await app.listen(3000); // 포트 3000
}
bootstrap();
