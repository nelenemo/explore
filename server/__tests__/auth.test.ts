/** @jest-environment node */
import jwt from 'jsonwebtoken';
import request from 'supertest';

import { makeApp, TEST_SECRET } from '../test-utils';

const validUser = { name: 'Asha Gurung', email: 'Asha@Example.com', password: 'sup3rsecret' };

async function register(app: ReturnType<typeof makeApp>['app'], body: object = validUser) {
  return request(app).post('/api/auth/register').send(body);
}

describe('POST /api/auth/register', () => {
  it('creates an account and returns a token without the password hash', async () => {
    const { app } = makeApp();
    const res = await register(app);
    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({
      id: expect.any(String),
      name: 'Asha Gurung',
      email: 'asha@example.com',
    });
    expect(JSON.stringify(res.body)).not.toMatch(/hash|password/i);
  });

  it('stores a bcrypt hash, not the password', async () => {
    const { app, store } = makeApp();
    await register(app);
    const stored = store.findUserByEmail('asha@example.com');
    expect(stored?.passwordHash).toMatch(/^\$2[aby]\$/);
    expect(stored?.passwordHash).not.toContain(validUser.password);
  });

  it('rejects a duplicate email regardless of letter case', async () => {
    const { app } = makeApp();
    await register(app);
    const res = await register(app, { ...validUser, email: 'ASHA@example.com' });
    expect(res.status).toBe(409);
  });

  it.each([
    ['short password', { ...validUser, password: 'short' }],
    ['bad email', { ...validUser, email: 'not-an-email' }],
    ['missing name', { email: validUser.email, password: validUser.password }],
    ['non-string password', { ...validUser, password: 12345678 }],
    ['password over 72 bytes', { ...validUser, password: 'a'.repeat(73) }],
  ])('rejects %s with 400', async (_label, body) => {
    const { app } = makeApp();
    const res = await register(app, body);
    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
  });

  it('returns 400 for malformed JSON', async () => {
    const { app } = makeApp();
    const res = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{bad');
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  it('signs in with correct credentials (email is case-insensitive)', async () => {
    const { app } = makeApp();
    await register(app);
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ASHA@example.com', password: validUser.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it('gives the same generic error for a wrong password and an unknown email', async () => {
    const { app } = makeApp();
    await register(app);
    const wrong = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: 'wrong-password' });
    const unknown = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'whatever123' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  it('returns 401 when fields are missing', async () => {
    const { app } = makeApp();
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/me (JWT)', () => {
  it('returns the user for a valid token', async () => {
    const { app } = makeApp();
    const { body } = await register(app);
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${body.token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('asha@example.com');
  });

  it('rejects a missing token, garbage, and a wrong scheme', async () => {
    const { app } = makeApp();
    const { body } = await register(app);
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    expect(
      (await request(app).get('/api/auth/me').set('Authorization', 'Bearer garbage')).status,
    ).toBe(401);
    expect(
      (await request(app).get('/api/auth/me').set('Authorization', `Basic ${body.token}`)).status,
    ).toBe(401);
  });

  it('rejects a token signed with a different secret', async () => {
    const { app } = makeApp();
    const { body } = await register(app);
    const forged = jwt.sign({}, 'another-secret-another-secret-another-1', { subject: body.user.id });
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${forged}`);
    expect(res.status).toBe(401);
  });

  it('rejects an "alg: none" token', async () => {
    const { app } = makeApp();
    const { body } = await register(app);
    const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ sub: body.user.id })).toString('base64url');
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${header}.${payload}.`);
    expect(res.status).toBe(401);
  });

  it('rejects a token signed with a different HS algorithm', async () => {
    const { app } = makeApp();
    const { body } = await register(app);
    const hs512 = jwt.sign({}, TEST_SECRET, { algorithm: 'HS512', subject: body.user.id });
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${hs512}`);
    expect(res.status).toBe(401);
  });

  it('rejects an expired token', async () => {
    const { app } = makeApp();
    const { body } = await register(app);
    const expired = jwt.sign({}, TEST_SECRET, {
      algorithm: 'HS256',
      subject: body.user.id,
      expiresIn: -10,
    });
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${expired}`);
    expect(res.status).toBe(401);
  });

  it('rejects a valid token whose user no longer exists', async () => {
    const { app } = makeApp();
    const ghost = jwt.sign({}, TEST_SECRET, { algorithm: 'HS256', subject: 'no-such-user' });
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${ghost}`);
    expect(res.status).toBe(401);
  });
});

describe('rate limiting', () => {
  it('returns 429 after too many auth attempts', async () => {
    const { app } = makeApp({ rateLimit: true });
    let last = 0;
    for (let i = 0; i < 32; i++) {
      last = (await request(app).post('/api/auth/login').send({ email: 'a@b.co', password: 'x' }))
        .status;
    }
    expect(last).toBe(429);
  });
});

describe('hardening', () => {
  it('does not advertise Express and sends security headers', async () => {
    const { app } = makeApp();
    const res = await request(app).get('/api/health');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('only allows configured CORS origins', async () => {
    const { app } = makeApp();
    const allowed = await request(app).get('/api/health').set('Origin', 'http://localhost:2025');
    const denied = await request(app).get('/api/health').set('Origin', 'https://evil.example');
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:2025');
    expect(denied.headers['access-control-allow-origin']).toBeUndefined();
  });
});
