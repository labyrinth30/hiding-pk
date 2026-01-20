import { Transform } from 'class-transformer';
import { CipherService } from './cipher.service';

export function SecretPk() {
  return Transform(({ value }) => {

    // 값이 숫자인 경우에만 암호화 수행
    if (typeof value === 'number') {

      // 데코레이터는 DI를 받을 수 없으니, 정적 메서드를 사용
      return CipherService.encryptStatic(value);
    }

    // 숫자가 아니면 건들지 않음
    return value;
  });
}
