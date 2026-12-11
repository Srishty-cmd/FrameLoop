import type { AuthContext } from '../middleware/authenticate';

declare global {
  namespace Express {
    interface Request {
      /** Set by the authenticate middleware. Role comes from the database, never from the client. */
      auth?: AuthContext;
    }
  }
}

export {};
