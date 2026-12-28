import { Controller, Get } from '@nestjs/common';
import type { HealthStatus } from './health.type.js';

@Controller('health')
export class HealthController {
    @Get()
    check(): { status: HealthStatus } {
        return {
            status: 'ok'
        }
    }
}
