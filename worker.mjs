/** What Cloudflare runs: the site as OpenNext built it, plus the weekly backup and the check on parcels. */
import site from "./.open-next/worker.js";
import { backup } from "./lib/server/backup.ts";
import { followCargo } from "./lib/server/cargo.ts";

// the same words as in wrangler.jsonc
const BACKUP = "0 3 * * MON";

const worker = {
  fetch: site.fetch,
  // a failure is thrown on purpose: Cloudflare then lists the run as failed
  async scheduled(event, env) {
    if (event.cron === BACKUP) console.log("backup saved", await backup(env));
    else console.log("parcels checked", await followCargo(env));
  },
};
export default worker;
