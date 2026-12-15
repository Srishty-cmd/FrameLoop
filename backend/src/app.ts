import { randomUUID } from 'node:crypto';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import type { Env } from './config/env';
import type { AuthProvider } from './integrations/auth-provider';
import type { Logger } from './lib/logger';
import { sendOk } from './lib/response';
import { createAuthenticate, requireRole } from './middleware/authenticate';
import { createErrorHandler, notFoundHandler } from './middleware/error-handler';
import { originCheck } from './middleware/origin-check';
import {
  authLimiter,
  defaultRateLimits,
  globalLimiter,
  type RateLimitConfig,
} from './middleware/rate-limit';
import { createAdminRouter } from './modules/admin/admin.routes';
import { createAuthRouter } from './modules/auth/auth.routes';
import { AuthService } from './modules/auth/auth.service';
import { createMarketplaceRouter } from './modules/marketplace/marketplace.routes';
import type { MarketplaceRepository } from './modules/marketplace/marketplace.repository';
import { MarketplaceService } from './modules/marketplace/marketplace.service';
import type { ProfileRepository } from './modules/users/profile.repository';
import { createUserRouter } from './modules/users/user.routes';
import { UserService } from './modules/users/user.service';

export interface AppDeps {
  env: Env;
  logger: Logger;
  auth: AuthProvider;
  profiles: ProfileRepository;
  marketplace: MarketplaceRepository;
  rateLimits?: RateLimitConfig;
}

export function createApp(deps: AppDeps): Express {
  const { env, logger, auth, profiles, marketplace } = deps;
  const limits = deps.rateLimits ?? defaultRateLimits;

  const app = express();
  app.set('trust proxy', env.TRUST_PROXY);

  // ---- request id + logging ----
  app.use(
    pinoHttp({
      logger,
      genReqId: (req, res) => {
        const id = randomUUID();
        res.setHeader('X-Request-Id', id);
        void req;
        return id;
      },
      autoLogging: { ignore: (req) => req.url === '/health' },
      customLogLevel: (_req, res, err) =>
        err || res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info',
      serializers: {
        req: (req) => ({ id: req.id, method: req.method, url: req.url }),
        res: (res) => ({ statusCode: res.statusCode }),
      },
    }),
  );

  // ---- security ----
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, cb) => cb(null, !origin || env.CORS_ORIGINS.includes(origin)),
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      maxAge: 600,
    }),
  );
  app.use(globalLimiter(limits));
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use(originCheck(env.CORS_ORIGINS));

  // ---- health (liveness) and readiness ----
  app.get('/health', (_req, res) => {
    sendOk(res, { status: 'ok', uptimeSeconds: Math.round(process.uptime()) });
  });

  app.get('/ready', async (_req, res) => {
    const check = async (fn: () => Promise<void>) => {
      try {
        await fn();
        return 'up';
      } catch {
        return 'down';
      }
    };
    const [database, supabaseAuth] = await Promise.all([
      check(() => profiles.ping()),
      check(() => auth.ping()),
    ]);
    const ready = database === 'up' && supabaseAuth === 'up';
    res.status(ready ? 200 : 503).json({
      success: ready,
      data: { status: ready ? 'ready' : 'not_ready', checks: { database, supabaseAuth } },
    });
  });

  // ---- wiring ----
  const authenticate = createAuthenticate({ auth, profiles });
  const authService = new AuthService(auth, profiles);
  const userService = new UserService(profiles);
  const authCfg = { service: authService, env, limiter: authLimiter(limits) };

  const api = express.Router();
  api.use(
    '/auth',
    createAuthRouter('customer', { ...authCfg, authenticate: authenticate('customer') }),
  );
  api.use(
    '/users',
    createUserRouter({ authenticate: authenticate('customer'), users: userService }),
  );
  api.use('/marketplace', createMarketplaceRouter(new MarketplaceService(marketplace)));

  // Admin API: separate cookie audience + ADMIN role required on everything except its own login.
  const adminGuard = [authenticate('admin'), requireRole('ADMIN')];
  api.use('/admin/auth', createAuthRouter('admin', { ...authCfg, authenticate: adminGuard[0]! }));
  api.use('/admin', createAdminRouter({ guard: adminGuard, profiles }));

  app.use('/api/v1', api);

  app.use(notFoundHandler);
  app.use(createErrorHandler(logger));
  return app;
}
