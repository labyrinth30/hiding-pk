import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, scryptSync } from 'crypto';

@Injectable()
export class CipherService {
  private static ALGORITHM = 'aes-256-ctr';

  // 데코레이터(Static context)를 위해 정적 변수로도 키를 저장해둡니다.
  private static STATIC_KEY: Buffer;
  private static STATIC_IV: Buffer;

  // 인스턴스용 변수
  private readonly key: Buffer;
  private readonly iv: Buffer;

  constructor(private readonly configService: ConfigService) {
    const password = this.configService.get<string>(
      'SECRET_PK_KEY',
      'default-password',
    );
    const salt = this.configService.get<string>(
      'SECRET_PK_SALT',
      'default-salt',
    );
    const ivString = this.configService.get<string>(
      'SECRET_PK_IV',
      '0123456789012345',
    );

    // 키 생성
    const key = scryptSync(password, salt, 32);
    const iv = Buffer.from(ivString);

    // 인스턴스 변수에 할당 (추후 Pipe에서 사용)
    this.key = key;
    this.iv = iv;

    // Static 변수에도 할당 (Decorator에서 사용하기 위함)
    CipherService.STATIC_KEY = key;
    CipherService.STATIC_IV = iv;
  }

  /**
   * [인스턴스 메서드] ConfigService를 주입받아 사용하는 곳(Pipe)에서 호출
   */
  encrypt(id: number): string {
    return CipherService.performEncrypt(id, this.key, this.iv);
  }

  decrypt(encryptedId: string): number {
    return CipherService.performDecrypt(encryptedId, this.key, this.iv);
  }

  /**
   * [정적 메서드] DTO 데코레이터처럼 DI가 불가능한 곳에서 호출
   * (앱이 실행되고 ConfigModule이 로드된 후에만 작동함)
   */
  static encryptStatic(id: number): string {
    if (!this.STATIC_KEY) this.loadEnvDirectly(); // 비상시 직접 로드
    return this.performEncrypt(id, this.STATIC_KEY, this.STATIC_IV);
  }

  // 실제 암호화 로직 (중복 제거)
  private static performEncrypt(id: number, key: Buffer, iv: Buffer): string {
    const cipher = createCipheriv(this.ALGORITHM, key, iv);
    let encrypted = cipher.update(id.toString(), 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return encrypted;
  }

  // 실제 복호화 로직 (중복 제거)
  private static performDecrypt(
    encryptedId: string,
    key: Buffer,
    iv: Buffer,
  ): number {
    try {
      const decipher = createDecipheriv(this.ALGORITHM, key, iv);
      let decrypted = decipher.update(encryptedId, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      const result = parseInt(decrypted, 10);
      return isNaN(result) ? 0 : result;
    } catch (error) {
      console.error('복호화 실패 원인 :', error.message);
      // 조작된 URL이 들어온 경우
      throw new Error('잘못된 URL입니다');
    }
  }

  // 혹시라도 Static Key가 없을 때(테스트 등) process.env에서 직접 로드하는 폴백
  private static loadEnvDirectly() {
    const password = process.env.SECRET_PK_KEY || 'fallback';
    const salt = process.env.SECRET_PK_SALT || 'salt';
    this.STATIC_KEY = scryptSync(password, salt, 32);
    this.STATIC_IV = Buffer.from(
      process.env.SECRET_PK_IV || '0123456789012345',
    );
  }
}
