import { Module } from '@danet/core';
import { HealthController } from './health/health.controller.ts';
import { UptimeService } from './health/uptime.service.ts';
import { AcceptLanguage } from './locale/accept-language.ts';
import { LocaleController } from './locale/locale.controller.ts';
import { LocaleCookie } from './locale/locale-cookie.ts';
import { LocaleService } from './locale/locale.service.ts';

@Module({
  controllers: [LocaleController, HealthController],
  injectables: [LocaleCookie, AcceptLanguage, LocaleService, UptimeService],
})
export class AppModule {}
