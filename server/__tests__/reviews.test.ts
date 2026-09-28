/** @jest-environment node */
import request from 'supertest';

import { destinations } from '../../src/data/destinations';
import { DESTINATION_IDS } from '../config';
import { makeApp } from '../test-utils';

type TestApp = ReturnType<typeof makeApp>['app'];

async function signUp(app: TestApp, name: string, email: string) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password: 'sup3rsecret' });
  return { token: res.body.token as string, id: res.body.user.id as string };
}

const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

it('keeps the API destination ids in sync with the app data', () => {
  expect([...DESTINATION_IDS].sort()).toEqual(destinations.map((d) => d.id).sort());
});

describe('ratings', () => {
  it('requires sign-in to rate', async () => {
    const { app } = makeApp();
    const res = await request(app).put('/api/destinations/pokhara/rating').send({ rating: 5 });
    expect(res.status).toBe(401);
  });

  it('records a rating and returns the new summary', async () => {
    const { app } = makeApp();
    const { token } = await signUp(app, 'Asha', 'asha@example.com');
    const res = await request(app)
      .put('/api/destinations/pokhara/rating')
      .set(bearer(token))
      .send({ rating: 4 });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ average: 4, count: 1, mine: 4 });
  });

  it('lets a user change their rating without counting twice', async () => {
    const { app } = makeApp();
    const { token } = await signUp(app, 'Asha', 'asha@example.com');
    await request(app).put('/api/destinations/pokhara/rating').set(bearer(token)).send({ rating: 2 });
    const res = await request(app)
      .put('/api/destinations/pokhara/rating')
      .set(bearer(token))
      .send({ rating: 5 });
    expect(res.body).toEqual({ average: 5, count: 1, mine: 5 });
  });

  it('averages ratings from different users, rounded to one decimal', async () => {
    const { app } = makeApp();
    const a = await signUp(app, 'Asha', 'a@example.com');
    const b = await signUp(app, 'Bikash', 'b@example.com');
    const c = await signUp(app, 'Chandra', 'c@example.com');
    for (const [user, rating] of [[a, 5], [b, 4], [c, 4]] as const) {
      await request(app)
        .put('/api/destinations/mustang/rating')
        .set(bearer(user.token))
        .send({ rating });
    }
    const anon = await request(app).get('/api/destinations/mustang/rating');
    expect(anon.body).toEqual({ average: 4.3, count: 3, mine: null });
    const mine = await request(app).get('/api/destinations/mustang/rating').set(bearer(b.token));
    expect(mine.body.mine).toBe(4);
  });

  it.each([0, 6, 3.5, -1, '5', null, undefined])('rejects rating %p', async (value) => {
    const { app } = makeApp();
    const { token } = await signUp(app, 'Asha', 'asha@example.com');
    const res = await request(app)
      .put('/api/destinations/pokhara/rating')
      .set(bearer(token))
      .send({ rating: value });
    expect(res.status).toBe(400);
  });

  it('returns 404 for an unknown destination', async () => {
    const { app } = makeApp();
    const { token } = await signUp(app, 'Asha', 'asha@example.com');
    const res = await request(app)
      .put('/api/destinations/atlantis/rating')
      .set(bearer(token))
      .send({ rating: 5 });
    expect(res.status).toBe(404);
  });

  it('lists a summary for every destination', async () => {
    const { app } = makeApp();
    const res = await request(app).get('/api/ratings');
    expect(Object.keys(res.body.ratings).sort()).toEqual([...DESTINATION_IDS].sort());
    expect(res.body.ratings.pokhara).toEqual({ average: 0, count: 0 });
  });
});

describe('comments', () => {
  it('is readable without signing in, but posting needs sign-in', async () => {
    const { app } = makeApp();
    expect((await request(app).get('/api/destinations/pokhara/comments')).body).toEqual({
      comments: [],
    });
    const res = await request(app).post('/api/destinations/pokhara/comments').send({ text: 'hi' });
    expect(res.status).toBe(401);
  });

  it('posts a comment with the author name and never exposes the email', async () => {
    const { app } = makeApp();
    const { token } = await signUp(app, 'Asha', 'asha@example.com');
    const res = await request(app)
      .post('/api/destinations/pokhara/comments')
      .set(bearer(token))
      .send({ text: '  Lovely lake views!  ' });
    expect(res.status).toBe(201);
    expect(res.body.comment).toMatchObject({
      text: 'Lovely lake views!',
      destinationId: 'pokhara',
      author: { name: 'Asha' },
    });
    expect(JSON.stringify(res.body)).not.toContain('asha@example.com');
  });

  it('lists newest first and only for the requested destination', async () => {
    const { app } = makeApp();
    const { token } = await signUp(app, 'Asha', 'asha@example.com');
    for (const text of ['first', 'second']) {
      await request(app).post('/api/destinations/pokhara/comments').set(bearer(token)).send({ text });
      await new Promise((resolve) => setTimeout(resolve, 5));
    }
    await request(app).post('/api/destinations/lumbini/comments').set(bearer(token)).send({ text: 'other' });
    const res = await request(app).get('/api/destinations/pokhara/comments');
    expect(res.body.comments.map((c: { text: string }) => c.text)).toEqual(['second', 'first']);
  });

  it.each([
    ['empty', ''],
    ['whitespace only', '   '],
    ['too long', 'x'.repeat(501)],
    ['not a string', 42],
  ])('rejects a %s comment', async (_label, text) => {
    const { app } = makeApp();
    const { token } = await signUp(app, 'Asha', 'asha@example.com');
    const res = await request(app)
      .post('/api/destinations/pokhara/comments')
      .set(bearer(token))
      .send({ text });
    expect(res.status).toBe(400);
  });

  it('stores markup as plain text without altering it', async () => {
    const { app } = makeApp();
    const { token } = await signUp(app, 'Asha', 'asha@example.com');
    const text = '<script>alert(1)</script>';
    const res = await request(app)
      .post('/api/destinations/pokhara/comments')
      .set(bearer(token))
      .send({ text });
    expect(res.body.comment.text).toBe(text);
    expect(res.headers['content-type']).toMatch(/application\/json/);
  });

  it('lets only the author delete a comment', async () => {
    const { app } = makeApp();
    const owner = await signUp(app, 'Asha', 'asha@example.com');
    const other = await signUp(app, 'Bikash', 'bikash@example.com');
    const created = await request(app)
      .post('/api/destinations/pokhara/comments')
      .set(bearer(owner.token))
      .send({ text: 'mine' });
    const id = created.body.comment.id;

    expect((await request(app).delete(`/api/comments/${id}`)).status).toBe(401);
    expect((await request(app).delete(`/api/comments/${id}`).set(bearer(other.token))).status).toBe(403);
    expect((await request(app).delete(`/api/comments/${id}`).set(bearer(owner.token))).status).toBe(204);
    expect((await request(app).delete(`/api/comments/${id}`).set(bearer(owner.token))).status).toBe(404);
    expect((await request(app).get('/api/destinations/pokhara/comments')).body.comments).toHaveLength(0);
  });
});
