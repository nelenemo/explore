import { compare, hash } from 'bcryptjs';
import cors from 'cors';
import express, { type ErrorRequestHandler, type Express } from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';

import { optionalAuth, requireAuth, signToken } from './auth';
import { DESTINATION_IDS, type ServerConfig } from './config';
import { toPublicUser, type RatingSummary, type Store } from './store';
import {
  validateCommentText,
  validateDestinationId,
  validateEmail,
  validateName,
  validatePassword,
  validateRating,
} from './validation';

export function createApp(config: ServerConfig, store: Store): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      // Only the configured app origins get CORS headers; other sites cannot read responses.
      origin: (origin, callback) => callback(null, !origin || config.corsOrigins.includes(origin)),
    }),
  );
  app.use(express.json({ limit: '10kb' }));

  // Compared against when an email is unknown, so login timing doesn't reveal which emails exist.
  const dummyHashPromise = hash('not-a-real-password', config.bcryptRounds);

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many attempts. Please try again in a few minutes.' },
    skip: () => !config.rateLimit,
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/auth/register', authLimiter, async (req, res) => {
    const name = validateName(req.body?.name);
    const email = validateEmail(req.body?.email);
    const password = validatePassword(req.body?.password);
    for (const field of [name, email, password]) {
      if (!field.ok) {
        res.status(400).json({ error: field.error });
        return;
      }
    }
    if (!name.ok || !email.ok || !password.ok) return;

    if (store.findUserByEmail(email.value)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await hash(password.value, config.bcryptRounds);
    const user = store.addUser({ name: name.value, email: email.value, passwordHash });
    res.status(201).json({ token: signToken(user, config), user: toPublicUser(user) });
  });

  app.post('/api/auth/login', authLimiter, async (req, res) => {
    const email = validateEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const user = email.ok ? store.findUserByEmail(email.value) : undefined;

    const matches = await compare(password, user?.passwordHash ?? (await dummyHashPromise));
    if (!user || !matches) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    res.json({ token: signToken(user, config), user: toPublicUser(user) });
  });

  app.get('/api/auth/me', requireAuth(config, store), (req, res) => {
    res.json({ user: req.user });
  });

  const writeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many requests. Please slow down.' },
    skip: () => !config.rateLimit,
  });
  const needsAuth = requireAuth(config, store);
  const maybeAuth = optionalAuth(config, store);

  // ---- ratings ----

  /** Average and count for every destination, used for the stars on cards. */
  app.get('/api/ratings', (_req, res) => {
    const summaries: Record<string, RatingSummary> = {};
    for (const id of DESTINATION_IDS) summaries[id] = store.ratingSummary(id);
    res.json({ ratings: summaries });
  });

  app.get('/api/destinations/:id/rating', maybeAuth, (req, res) => {
    const id = validateDestinationId(req.params.id);
    if (!id.ok) {
      res.status(404).json({ error: id.error });
      return;
    }
    res.json({
      ...store.ratingSummary(id.value),
      mine: req.user ? store.getRating(req.user.id, id.value) : null,
    });
  });

  app.put('/api/destinations/:id/rating', writeLimiter, needsAuth, (req, res) => {
    const id = validateDestinationId(req.params.id);
    if (!id.ok) {
      res.status(404).json({ error: id.error });
      return;
    }
    const rating = validateRating(req.body?.rating);
    if (!rating.ok) {
      res.status(400).json({ error: rating.error });
      return;
    }
    store.setRating(req.user!.id, id.value, rating.value);
    res.json({ ...store.ratingSummary(id.value), mine: rating.value });
  });

  // ---- comments ----

  app.get('/api/destinations/:id/comments', (req, res) => {
    const id = validateDestinationId(req.params.id);
    if (!id.ok) {
      res.status(404).json({ error: id.error });
      return;
    }
    res.json({ comments: store.listComments(id.value) });
  });

  app.post('/api/destinations/:id/comments', writeLimiter, needsAuth, (req, res) => {
    const id = validateDestinationId(req.params.id);
    if (!id.ok) {
      res.status(404).json({ error: id.error });
      return;
    }
    const text = validateCommentText(req.body?.text);
    if (!text.ok) {
      res.status(400).json({ error: text.error });
      return;
    }
    res.status(201).json({ comment: store.addComment(req.user!.id, id.value, text.value) });
  });

  app.delete('/api/comments/:commentId', writeLimiter, needsAuth, (req, res) => {
    const result = store.deleteComment(String(req.params.commentId), req.user!.id);
    if (result === 'not-found') {
      res.status(404).json({ error: 'Comment not found.' });
    } else if (result === 'forbidden') {
      res.status(403).json({ error: 'You can only delete your own comments.' });
    } else {
      res.status(204).end();
    }
  });

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found.' });
  });

  const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
    const type = (error as { type?: string }).type;
    if (type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Request body must be valid JSON.' });
    } else if (type === 'entity.too.large') {
      res.status(413).json({ error: 'Request body is too large.' });
    } else {
      console.error('[server] Unhandled error', error);
      res.status(500).json({ error: 'Something went wrong on the server.' });
    }
  };
  app.use(errorHandler);

  return app;
}
