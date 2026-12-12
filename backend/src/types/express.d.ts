import type { TokenPayload } from '../auth/tokenService';

declare global {
  namespace Express {
    interface Request {
      /** Set by the `requireAuth` middleware. */
      auth?: TokenPayload;
    }
  }
}

export {};
