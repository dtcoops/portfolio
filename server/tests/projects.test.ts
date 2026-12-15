import { describe, test, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/app';
import { Project } from '../src/models/project';

function adminToken() {
  return jwt.sign({ role: 'admin' }, process.env.JWT_SECRET as string, { expiresIn: '2h' });
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('GET /api/projects', () => {
  test('returns a list of projects', async () => {
    vi.spyOn(Project, 'find').mockResolvedValue([{ id: '1', title: 'Test Project' }] as any);

    const res = await request(app).get('/api/projects');

    expect(res.status).toBe(200);
    expect(res.body[0].title).toBe('Test Project');
  });
});

describe('POST /api/projects', () => {
  test('requires admin authentication', async () => {
    const res = await request(app).post('/api/projects').send({ title: 'New' });
    expect(res.status).toBe(401);
  });

  test('creates a project when authenticated', async () => {
    vi.spyOn(Project.prototype, 'save').mockResolvedValue({ id: '2', title: 'New' } as any);

    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${adminToken()}`)
      .send({ title: 'New' });

    expect(res.status).toBe(201);
  });
});

describe('PUT /api/projects/:id', () => {
  test('returns 404 when the project does not exist', async () => {
    vi.spyOn(Project, 'findOneAndUpdate').mockResolvedValue(null);

    const res = await request(app)
      .put('/api/projects/999')
      .set('Authorization', `Bearer ${adminToken()}`)
      .send({ title: 'Updated' });

    expect(res.status).toBe(404);
  });

  test('updates successfully when the project exists', async () => {
    vi.spyOn(Project, 'findOneAndUpdate').mockResolvedValue({ id: '1', title: 'Updated' } as any);

    const res = await request(app)
      .put('/api/projects/1')
      .set('Authorization', `Bearer ${adminToken()}`)
      .send({ title: 'Updated' });

    expect(res.status).toBe(200);
  });
});

describe('DELETE /api/projects/:id', () => {
  test('returns 404 when the project does not exist', async () => {
    vi.spyOn(Project, 'findOneAndDelete').mockResolvedValue(null);

    const res = await request(app).delete('/api/projects/999').set('Authorization', `Bearer ${adminToken()}`);

    expect(res.status).toBe(404);
  });

  test('deletes successfully when the project exists', async () => {
    vi.spyOn(Project, 'findOneAndDelete').mockResolvedValue({ id: '1', title: 'Deleted' } as any);

    const res = await request(app).delete('/api/projects/1').set('Authorization', `Bearer ${adminToken()}`);

    expect(res.status).toBe(200);
  });
});

describe('GET /api/projects — error handling', () => {
  test('returns 500 when the database call fails', async () => {
    vi.spyOn(Project, 'find').mockRejectedValue(new Error('DB down'));

    const res = await request(app).get('/api/projects');

    expect(res.status).toBe(500);
  });
});

describe('POST /api/projects — error handling', () => {
  test('returns 400 when saving fails', async () => {
    vi.spyOn(Project.prototype, 'save').mockRejectedValue(new Error('Validation failed'));

    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${adminToken()}`)
      .send({ title: 'New' });

    expect(res.status).toBe(400);
  });
});

describe('PUT /api/projects/:id — error handling', () => {
  test('returns 400 when the update throws', async () => {
    vi.spyOn(Project, 'findOneAndUpdate').mockRejectedValue(new Error('Validation failed'));

    const res = await request(app)
      .put('/api/projects/1')
      .set('Authorization', `Bearer ${adminToken()}`)
      .send({ title: 'Updated' });

    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/projects/:id — error handling', () => {
  test('returns 500 when the delete throws', async () => {
    vi.spyOn(Project, 'findOneAndDelete').mockRejectedValue(new Error('DB down'));

    const res = await request(app)
      .delete('/api/projects/1')
      .set('Authorization', `Bearer ${adminToken()}`);

    expect(res.status).toBe(500);
  });
});

describe('Project model completionDate', () => {
  const base = { id: 'x', title: 'X', topic: 'personal', desc: 'd', thumb: 't' };

  test.each(['04-2026', '12-2025', undefined])('accepts %s', async (completionDate) => {
    const err = await new Project({ ...base, completionDate }).validate().catch((e) => e);
    expect(err?.errors.completionDate).toBeUndefined();
  });

  test.each(['2026', '4-2026', '13-2026', '00-2026', '2026-04'])('rejects %s', async (completionDate) => {
    const err = await new Project({ ...base, completionDate }).validate().catch((e) => e);
    expect(err?.errors.completionDate).toBeDefined();
  });
});
