import { Module } from '@nestjs/common';
import { SeedsService } from './seeds.service.js';

@Module({
  providers: [SeedsService],
  exports: [SeedsService],
})
export class SeedsModule {}
