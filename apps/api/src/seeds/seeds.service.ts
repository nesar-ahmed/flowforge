import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { hashPassword } from '../common/password.util.js';
import { User } from '../users/user.entity.js';

export interface SeedResult {
  email: string;
  userId: string;
}

@Injectable()
export class SeedsService {
  private readonly logger = new Logger(SeedsService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Idempotent seed: ensures the demo account exists with the configured
   * credentials. Other accounts are never touched.
   */
  async seed(): Promise<SeedResult> {
    const name = (this.configService.get<string>('SEED_DEMO_NAME') ?? 'Demo Manager').trim();
    const email = (this.configService.get<string>('SEED_DEMO_EMAIL') ?? 'demo@flowforge.dev')
      .trim()
      .toLowerCase();
    const password = this.configService.get<string>('SEED_DEMO_PASSWORD') ?? 'FlowForgeDemo123!';
    const passwordHash = await hashPassword(password);

    const users = this.dataSource.getRepository(User);
    const existing = await users.findOne({ where: { email } });
    let user: User;
    if (existing) {
      existing.name = name;
      existing.passwordHash = passwordHash;
      user = await users.save(existing);
    } else {
      user = await users.save(users.create({ name, email, passwordHash }));
    }

    this.logger.log(`Demo account is ready for ${email}`);
    return { email, userId: user.id };
  }
}
