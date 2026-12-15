import 'dotenv/config';
import { createApp } from './app';
import { loadEnv } from './config/env';
import { createPrisma } from './db/prisma';
import {
  SupabaseAuthProvider,
  createAnonClient,
  createServiceClient,
} from './integrations/supabase';
import { createLogger } from './lib/logger';
import { PrismaMarketplaceRepository } from './modules/marketplace/marketplace.repository';
import { PrismaProfileRepository } from './modules/users/profile.repository';

function main() {
  let env;
  try {
    env = loadEnv();
  } catch (err) {
    console.error((err as Error).message);
    process.exit(1);
  }

  const logger = createLogger(env);
  const prisma = createPrisma(env);
  const auth = new SupabaseAuthProvider(createAnonClient(env), createServiceClient(env), env);
  const app = createApp({
    env,
    logger,
    auth,
    profiles: new PrismaProfileRepository(prisma),
    marketplace: new PrismaMarketplaceRepository(prisma),
  });

  const server = app.listen(env.PORT, () => {
    logger.info(`FrameLoop API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, 'Shutting down gracefully');
    const force = setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10_000);
    force.unref();
    server.close(async () => {
      await prisma.$disconnect().catch(() => undefined);
      logger.info('Shutdown complete');
      process.exit(0);
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('unhandledRejection', (reason) =>
    logger.error({ reason }, 'Unhandled promise rejection'),
  );
}

main();
