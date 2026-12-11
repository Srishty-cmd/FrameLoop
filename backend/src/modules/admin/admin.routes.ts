import { Router, type RequestHandler } from 'express';
import { sendOk } from '../../lib/response';
import type { ProfileRepository } from '../users/profile.repository';

/** Routes below require an authenticated ADMIN (guards are applied by the caller). */
export function createAdminRouter(deps: {
  guard: RequestHandler[];
  profiles: ProfileRepository;
}): Router {
  const r = Router();
  r.use(...deps.guard);

  // Dashboard overview scaffold. Real admin modules (moderation, users, ...) arrive in later phases.
  r.get('/overview', async (_req, res) => {
    sendOk(res, { counts: await deps.profiles.countByRole() });
  });

  return r;
}
