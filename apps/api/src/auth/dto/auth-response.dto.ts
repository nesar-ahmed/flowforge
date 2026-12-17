import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from '../../users/dto/user-response.dto.js';

export class AuthResponseDto {
  @ApiProperty({
    type: String,
    description:
      'JWT access token. Also set as the httpOnly `flowforge_token` cookie on the response.',
  })
  accessToken!: string;

  @ApiProperty({ type: String, enum: ['Bearer'], example: 'Bearer' })
  tokenType!: 'Bearer';

  @ApiProperty({ type: UserResponseDto })
  user!: UserResponseDto;
}

export class AuthMeResponseDto {
  @ApiProperty({ type: UserResponseDto })
  user!: UserResponseDto;
}
