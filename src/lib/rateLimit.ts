type RateLimitBucket = {
  count: number;
  resetTime: number;
};

const cache = new Map<string, RateLimitBucket>();

export function rateLimit(ip: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = cache.get(ip);

  if (!bucket) {
    cache.set(ip, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (now > bucket.resetTime) {
    bucket.count = 1;
    bucket.resetTime = now + windowMs;
    return true;
  }

  if (bucket.count >= limit) {
    return false;
  }

  bucket.count += 1;
  return true;
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp;
  }
  return "127.0.0.1";
}

// Periodically clean up expired entries to avoid memory leak
if (typeof global !== 'undefined') {
  const globalAny = global as any;
  if (!globalAny.__rateLimitCleanupInterval) {
    globalAny.__rateLimitCleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [key, value] of cache.entries()) {
        if (now > value.resetTime) {
          cache.delete(key);
        }
      }
    }, 60000);
  }
}
