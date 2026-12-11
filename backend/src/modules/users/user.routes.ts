import { Router } from 'express';
import { sendOk } from '../../lib/response';
import type { RequestHandler } from 'express';
import { validate } from '../../middleware/validate';
import { toProfileDto, type UserService } from './user.service';
import { updateProfileSchema } from './user.schemas';

export function createUserRouter(deps: {
  authenticate: RequestHandler;
  users: UserService;
}): Router {
  const r = Router();
  r.use(deps.authenticate);

  r.get('/me', (req, res) => {
    sendOk(res, { user: toProfileDto(req.auth!.profile) });
  });

  r.patch('/me', validate({ body: updateProfileSchema }), async (req, res) => {
    const user = await deps.users.updateOwnProfile(req.auth!.userId, req.body);
    sendOk(res, { user });
  });

  return r;
}
