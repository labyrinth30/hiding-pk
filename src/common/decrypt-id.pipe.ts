import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import { CipherService } from './cipher.service';

@Injectable()
export class DecryptIdPipe implements PipeTransform {
  constructor(private readonly cipherService: CipherService) {}

  transform(value: string): number {
    try {
      // 인스턴스 메서드 호출
      return this.cipherService.decrypt(value);
    } catch (error) {
      throw new BadRequestException('잘못된 ID 형식입니다.');
    }
  }
}
