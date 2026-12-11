import type { RequestHandler } from 'express';
import { Errors } from '../lib/errors';

const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * CSRF defence-in-depth for cookie sessions: a state-changing request that carries an Origin header
 * must come from an allowed origin. (SameSite cookies + CORS preflight on JSON are the primary defences.)
 */
export function originCheck(allowed: string[]): RequestHandler {
  const set = new Set(allowed);
  return (req, _res, next) => {
    if (SAFE.has(req.method)) return next();
    const origin = req.get('origin');
    if (origin && !set.has(origin)) return next(Errors.forbidden('Origin not allowed'));
    next();
  };
}
