/** What Cloudflare runs: the site as OpenNext built it, plus the weekly backup. */
import site from "./.open-next/worker.js";
import { backup } from "./lib/server/backup.ts";

const worker = {
  fetch: site.fetch,
  // a failure is thrown on purpose: Cloudflare then lists the run as failed
  async scheduled(_event, env) {
    console.log("backup saved", await backup(env));
  },
};
export default worker;
