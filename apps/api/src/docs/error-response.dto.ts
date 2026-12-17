import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/** Standard NestJS error envelope used in Swagger error responses. */
export class ErrorResponseDto {
  @ApiProperty({ type: Number, example: 400, description: 'HTTP status code' })
  statusCode!: number;

  @ApiProperty({
    description: 'Error message, or a list of validation error messages',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    example: 'Workflow not found',
  })
  message!: string | string[];

  @ApiPropertyOptional({ type: String, example: 'Not Found' })
  error?: string;
}
