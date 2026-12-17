import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { normalizeEmail } from '../../common/transforms.js';

export class LoginDto {
  @ApiProperty({
    type: String,
    format: 'email',
    example: 'demo@flowforge.dev',
    description: 'Registered email address (case-insensitive)',
  })
  @Transform(normalizeEmail)
  @IsString({ message: 'Email must be a string' })
  @IsEmail({}, { message: 'A valid email address is required' })
  email!: string;

  @ApiProperty({
    type: String,
    format: 'password',
    example: 'FlowForgeDemo123!',
    description: 'Account password',
  })
  @IsString({ message: 'Password must be a string' })
  @IsNotEmpty({ message: 'Password is required' })
  password!: string;
}
