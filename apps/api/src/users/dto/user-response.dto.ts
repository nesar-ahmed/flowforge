import { ApiProperty } from '@nestjs/swagger';

/** Public user profile returned by the API. Never includes password data. */
export class UserResponseDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id!: string;

  @ApiProperty({ type: String, example: 'Demo Manager' })
  name!: string;

  @ApiProperty({ type: String, format: 'email', example: 'demo@flowforge.dev' })
  email!: string;

  @ApiProperty({ type: Date, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: Date, format: 'date-time' })
  updatedAt!: Date;
}
