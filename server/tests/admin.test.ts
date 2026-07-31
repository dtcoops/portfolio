import { describe, test, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';

describe('POST /api/admin/login', () => {
  test('returns a token for the correct password', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send({ password: 'test-admin-password' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('rejects an incorrect password', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send({ password: 'wrong' });

    expect(res.status).toBe(401);
  });

  test('rejects a token that fails verification', async () => {
  const res = await request(app)
    .post('/api/projects')
    .set('Authorization', 'Bearer not-a-real-token')
    .send({ title: 'New' });

  expect(res.status).toBe(401);
});
});