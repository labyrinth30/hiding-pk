import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class CreateSampleDto {
  @IsEmail({}, { message: '이메일 형식이 올바르지 않습니다.' })
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  nickname: string;
}
