import type { Request, RequestHandler } from 'express';
import type { TokenPayload, TokenService } from '../auth/tokenService';
import { ForbiddenError, UnauthorizedError } from '../shared/errors';

export function requireAuth(tokens: TokenService): RequestHandler {
  return (req, _res, next) => {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedError();
    }
    req.auth = tokens.verify(token);
    next();
  };
}

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.auth?.role !== 'admin') {
    throw new ForbiddenError('Only admins can perform this action');
  }
  next();
};

/** For handlers mounted behind requireAuth: returns the authenticated caller. */
export function currentUser(req: Request): TokenPayload {
  if (!req.auth) throw new UnauthorizedError();
  return req.auth;
}
