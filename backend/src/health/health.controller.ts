import { Controller, Get } from '@danet/core';
import { UptimeService } from './uptime.service.ts';

@Controller('api')
export class HealthController {
  public constructor(private readonly uptime: UptimeService) {}

  @Get('health')
  public health() {
    return { status: 'ok', uptime: this.uptime.seconds() };
  }
}
