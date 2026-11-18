import { Injectable } from '@danet/core';

/** How long the server has been running. */
@Injectable()
export class UptimeService {
  private readonly startedAt = Date.now();

  public seconds(): number {
    return Math.round((Date.now() - this.startedAt) / 1000);
  }
}
