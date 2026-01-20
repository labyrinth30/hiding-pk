import { Exclude, Expose } from 'class-transformer';
import { SecretPk } from '../common/secret-pk.decorator';

@Exclude()
export class SampleResponseDto {
  @Expose()
  @SecretPk() // 응답으로 나갈 때 자동으로 암호화
  id: number | string;

  @Expose()
  email: string;

  @Expose()
  nickname: string;

  constructor(partial: Partial<SampleResponseDto>) {
    Object.assign(this, partial);
  }
}
