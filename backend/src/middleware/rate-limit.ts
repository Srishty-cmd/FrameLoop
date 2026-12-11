import { rateLimit } from 'express-rate-limit';
import { Errors } from '../lib/errors';

export interface RateLimitConfig {
  globalMax: number;
  authMax: number;
}

export const defaultRateLimits: RateLimitConfig = { globalMax: 300, authMax: 20 };

const make = (max: number, windowMs: number) =>
  rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (_req, _res, next) => next(Errors.rateLimited()),
  });

/** 300 requests / 15 min / IP for the whole API. */
export const globalLimiter = (cfg: RateLimitConfig) => make(cfg.globalMax, 15 * 60 * 1000);
/** Stricter limit for credential endpoints (brute-force protection): 20 / 15 min / IP. */
export const authLimiter = (cfg: RateLimitConfig) => make(cfg.authMax, 15 * 60 * 1000);
