import { Router } from 'express';
import { sendOk } from '../../lib/response';
import { validate } from '../../middleware/validate';
import { listingParamsSchema, marketplaceQuerySchema } from './marketplace.schemas';
import type { MarketplaceService } from './marketplace.service';

export function createMarketplaceRouter(service: MarketplaceService): Router {
  const router = Router();
  router.get('/', validate({ query: marketplaceQuerySchema }), async (_req, res) => {
    sendOk(res, await service.list(res.locals.validated.query));
  });
  router.get('/:id', validate({ params: listingParamsSchema }), async (_req, res) => {
    sendOk(res, await service.detail(res.locals.validated.params.id));
  });
  return router;
}
