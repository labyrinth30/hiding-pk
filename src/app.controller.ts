import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  NotFoundException,
} from '@nestjs/common';
import { SampleResponseDto } from './dto/sample.dto';
import { CreateSampleDto } from './dto/create-sample.dto'; // 1. 새로 만든 DTO 임포트
import { DecryptIdPipe } from './common/decrypt-id.pipe';

@Controller('api/v1/sample')
export class AppController {
  // 가상의 DB (const가 아니라 수정 가능한 배열)
  private users = [
    { id: 1, email: 'user1@email.com', nickname: 'NestMaster' },
    { id: 100, email: 'user2@email.com', nickname: 'MashUp-Crew' },
    { id: 123456, email: 'user3@gmail.com', nickname: 'MashUp-Master' },
  ];

  // 1. 전체 유저 목록 조회
  @Get()
  findAll(): SampleResponseDto[] {
    return this.users.map((user) => new SampleResponseDto(user));
  }

  // [추가됨] 2. 유저 생성 (POST)
  @Post()
  create(@Body() body: CreateSampleDto): SampleResponseDto {
    // 2-1. 다음 ID 생성 (Auto Increment 시뮬레이션)
    // 현재 유저 중 가장 큰 ID를 찾아서 1을 더합니다. 유저가 없으면 1번부터 시작.
    const nextId =
      this.users.length > 0 ? Math.max(...this.users.map((u) => u.id)) + 1 : 1;

    // 2-2. 새 유저 객체 생성
    const newUser = {
      id: nextId,
      email: body.email,
      nickname: body.nickname,
    };

    // 2-3. 가상의 DB에 저장
    this.users.push(newUser);
    console.log(`[서버 로그] 새 유저 생성됨: ID ${nextId} (${body.nickname})`);

    // 2-4. 응답 (DTO로 감싸면 ID가 자동으로 암호화됨)
    return new SampleResponseDto(newUser);
  }

  // 3. 상세 조회 (GET)
  @Get('get/:id')
  getOne(@Param('id', DecryptIdPipe) id: number | string): SampleResponseDto {
    const numericId = id as number;
    console.log(`[서버 로그] 요청한 ID(복호화됨): ${numericId}`);

    const foundUser = this.users.find((u) => u.id === numericId);

    if (!foundUser) {
      throw new NotFoundException(
        `ID가 ${numericId}인 유저를 찾을 수 없습니다.`,
      );
    }

    return new SampleResponseDto(foundUser);
  }
}
