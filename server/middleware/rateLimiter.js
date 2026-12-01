import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

// Rate limiter: Max 20 messages per minute per user / IP
export const messageRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // 20 requests per minute
  standardHeaders: true,
  legacyHeaders: false,
  validate: { ip: false },
  keyGenerator: (req) => {
    return req.user?.id || ipKeyGenerator(req);
  },
  handler: (req, res) => {
    res.status(429).json({
      error: 'Rate limit exceeded: You can only send up to 20 messages per minute. Please wait a moment.'
    });
  }
});

// General API Rate limiter: 120 requests per minute
export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { ip: false },
  keyGenerator: (req) => req.user?.id || ipKeyGenerator(req)
});
