import { AppConfig } from './app-config.ts';
import { BuiltSite } from './built-site.ts';
import { SiteServer } from './site-server.ts';

if (import.meta.main) {
  const config = AppConfig.fromEnv();
  const site = new BuiltSite(config.siteDist);
  if (!(await site.isBuilt())) {
    console.error(`No built site at ${site.root}. Run "deno task build:site" (or npm run build in site/) first.`);
    Deno.exit(1);
  }
  const app = await new SiteServer(site).create();
  await app.listen(config.port);
}
