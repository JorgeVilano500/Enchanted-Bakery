import 'server-only';
import { createHmac, randomUUID } from 'node:crypto';

const WINDOW_MS = 60 * 60 * 1000;
const MAX_TRACKED = 10_000;

type Count = { used: number; resetsAt: number };

/**
 * Per-visitor limit kept in memory, because there is no database yet. Each server
 * instance counts on its own and starts over when it restarts.
 */
export function createRateLimiter(maxPerHour: number): (ip: string) => boolean {
  const counts = new Map<string, Count>();
  // Raw IPs are never kept (Security.md §5). Counts don't outlive this process, so
  // without IP_HASH_SALT a random salt protects them just as well.
  const fallbackSalt = randomUUID();

  function makeRoom(now: number) {
    for (const [key, { resetsAt }] of counts) if (resetsAt <= now) counts.delete(key);
    const oldest = counts.keys().next();
    if (counts.size >= MAX_TRACKED && !oldest.done) counts.delete(oldest.value);
  }

  /** Counts one request and says whether it's allowed. */
  return function allow(ip) {
    const now = Date.now();
    const key = createHmac('sha256', process.env.IP_HASH_SALT || fallbackSalt).update(ip).digest('hex');
    const count = counts.get(key);
    if (count && count.resetsAt > now) {
      count.used += 1;
      return count.used <= maxPerHour;
    }
    if (counts.size >= MAX_TRACKED) makeRoom(now);
    counts.set(key, { used: 1, resetsAt: now + WINDOW_MS });
    return true;
  };
}
