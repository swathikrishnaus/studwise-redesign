/* A light brake on repeated form submissions from one address. It lives in
   the server's memory, so it resets on deploys and isn't shared between
   server instances: enough to slow down a script, not a guarantee. */

export function rateLimit({ windowMs, max }: { windowMs: number; max: number }) {
  const recent = new Map<string, number[]>();
  /** Records a submission and says whether this address is over the limit */
  return function tooMany(ip: string) {
    const now = Date.now();
    const hits = (recent.get(ip) ?? []).filter((t) => now - t < windowMs);
    hits.push(now);
    recent.set(ip, hits);
    if (recent.size > 5000) recent.clear();
    return hits.length > max;
  };
}

/** The visitor's address, as passed on by the hosting platform's proxy */
export const clientIp = (request: Request) => request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
