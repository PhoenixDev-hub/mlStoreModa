import {
  Controller,
  Get,
  Inject,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { HealthStatus } from './health.type.js';
import type { Database } from '../database/client.js';
import { DATABASE } from '../database/database.module.js';

@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(@Inject(DATABASE) private readonly db: Database) {}

  @Get()
  async check(): Promise<{ status: HealthStatus }> {
    try {
      await this.db.orm.public.StoreSettings.select('id').first();
    } catch {
      this.logger.error('Database check failed');
      throw new ServiceUnavailableException('Serviço indisponível');
    }
    return { status: 'ok' };
  }
}
