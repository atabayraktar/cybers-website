import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";
import d1NextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";

/**
 * Pages are made at build time and kept in KV. Saving in the panel marks them old in D1 (revalidatePath);
 * each is then made anew from the database at its next visit.
 */
const config = {
  ...defineCloudflareConfig({
    incrementalCache: kvIncrementalCache,
    tagCache: d1NextTagCache,
    queue: memoryQueue,
    enableCacheInterception: true,
  }),
  buildCommand: "npm run build && node scripts/warm-files.mjs",
};

export default config;
