import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length, MaxLength } from 'class-validator';
import { normalizeEmail, trimString } from '../../common/transforms.js';

export class RegisterDto {
  @ApiProperty({
    type: String,
    example: 'Ada Lovelace',
    minLength: 1,
    maxLength: 120,
    description: 'Display name (leading/trailing whitespace is trimmed)',
  })
  @Transform(trimString)
  @IsString({ message: 'Name must be a string' })
  @Length(1, 120, { message: 'Name must be between 1 and 120 characters long' })
  name!: string;

  @ApiProperty({
    type: String,
    format: 'email',
    example: 'ada@example.com',
    maxLength: 255,
    description: 'Unique email address (trimmed and lowercased before storage)',
  })
  @Transform(normalizeEmail)
  @IsString({ message: 'Email must be a string' })
  @IsEmail({}, { message: 'A valid email address is required' })
  @MaxLength(255, { message: 'Email must be at most 255 characters long' })
  email!: string;

  @ApiProperty({
    type: String,
    format: 'password',
    example: 'StrongPass123!',
    minLength: 8,
    maxLength: 72,
    description: 'Password between 8 and 72 characters long',
  })
  @IsString({ message: 'Password must be a string' })
  @Length(8, 72, { message: 'Password must be between 8 and 72 characters long' })
  password!: string;
}
