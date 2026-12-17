const buckets = new Map();

function rateLimit({ windowMs = 15 * 60 * 1000, max = 10, keyGenerator } = {}) {
  return (req, res, next) => {
    const key = keyGenerator ? keyGenerator(req) : (req.ip || req.socket.remoteAddress || "unknown");
    const now = Date.now();
    const current = buckets.get(key);
    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    current.count += 1;
    if (current.count > max) {
      res.set("Retry-After", String(Math.ceil((current.resetAt - now) / 1000)));
      return res.status(429).json({ success: false, message: "Too many attempts. Please try again later." });
    }
    return next();
  };
}

module.exports = rateLimit;
