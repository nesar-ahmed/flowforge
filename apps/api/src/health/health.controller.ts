import { Controller, Get } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { DataSource } from 'typeorm';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly dataSource: DataSource) {}

  @Get()
  @ApiOperation({
    summary: 'API and database health check',
    description: 'Runs `SELECT 1` against PostgreSQL before reporting healthy.',
  })
  @ApiOkResponse({
    description: 'API and database are reachable.',
    schema: {
      type: 'object',
      required: ['status', 'service', 'timestamp'],
      properties: {
        status: { type: 'string', example: 'ok' },
        service: { type: 'string', example: 'flowforge-api' },
        timestamp: { type: 'string', format: 'date-time', example: '2026-12-17T11:14:09.609Z' },
      },
    },
  })
  @ApiServiceUnavailableResponse({ description: 'Database connectivity check failed.' })
  async check(): Promise<{ status: 'ok'; service: string; timestamp: string }> {
    await this.dataSource.query('SELECT 1');
    return {
      status: 'ok',
      service: 'flowforge-api',
      timestamp: new Date().toISOString(),
    };
  }
}
