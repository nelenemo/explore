import type { NextFunction, Request, Response } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';

import type { ServerConfig } from './config';
import { toPublicUser, type PublicUser, type Store, type User } from './store';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Set by requireAuth / optionalAuth when a valid token is supplied. */
      user?: PublicUser;
    }
  }
}

/** Signs an HS256 JWT whose subject is the user id. */
export function signToken(user: User, config: ServerConfig): string {
  return jwt.sign({ name: user.name }, config.jwtSecret, {
    algorithm: 'HS256',
    subject: user.id,
    expiresIn: config.jwtExpiresIn as SignOptions['expiresIn'],
  });
}

/** Returns the user id (`sub`) for a valid token, or null. */
export function verifyToken(token: string, config: ServerConfig): string | null {
  try {
    // Pin the algorithm so tokens signed with "none" or another algorithm are rejected.
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    return typeof payload === 'object' && typeof payload.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}

function bearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header) return null;
  const [scheme, token] = header.split(' ');
  return scheme?.toLowerCase() === 'bearer' && token ? token : null;
}

function resolveUser(req: Request, config: ServerConfig, store: Store): PublicUser | null {
  const token = bearerToken(req);
  if (!token) return null;
  const userId = verifyToken(token, config);
  const user = userId ? store.findUserById(userId) : undefined;
  return user ? toPublicUser(user) : null;
}

/** Rejects the request with 401 unless it carries a valid token for an existing user. */
export function requireAuth(config: ServerConfig, store: Store) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = resolveUser(req, config, store);
    if (!user) {
      res.status(401).json({ error: 'Please sign in to continue.' });
      return;
    }
    req.user = user;
    next();
  };
}

/** Attaches `req.user` when a valid token is supplied; otherwise continues anonymously. */
export function optionalAuth(config: ServerConfig, store: Store) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const user = resolveUser(req, config, store);
    if (user) req.user = user;
    next();
  };
}
