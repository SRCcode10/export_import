import { Test, type TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { eq } from 'drizzle-orm';
import {
  account,
  rateLimit,
  session,
  user,
  verification,
} from '@importexport/db/schema';
import { AppModule } from '../src/app.module.js';
import { configureHttpApplication } from '../src/configure-http.js';
import { database } from '../src/database/database.js';

function sessionCookie(response: request.Response) {
  const cookies = response.headers['set-cookie'];
  const firstCookie = Array.isArray(cookies) ? cookies[0] : cookies;
  if (!firstCookie)
    throw new Error('Expected Better Auth to set a session cookie.');
  return firstCookie.split(';')[0];
}

describe('Better Auth and tRPC integration', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication({ bodyParser: false });
    configureHttpApplication(app);
    await app.init();
  });

  beforeEach(async () => {
    await database.db.delete(account);
    await database.db.delete(session);
    await database.db.delete(verification);
    await database.db.delete(rateLimit);
    await database.db.delete(user);
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers customers and authenticates protected tRPC requests', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/sign-up/email')
      .set('Origin', 'mobile://')
      .send({
        name: 'Role Injection',
        email: 'injection@example.com',
        password: 'correct-horse-battery',
        role: 'admin',
      })
      .expect(400);

    const registration = await request(app.getHttpServer())
      .post('/api/auth/sign-up/email')
      .set('Origin', 'mobile://')
      .send({
        name: 'Test Customer',
        email: 'CUSTOMER@example.com',
        password: 'correct-horse-battery',
      })
      .expect(200);

    expect(registration.body.user).toMatchObject({
      email: 'customer@example.com',
      role: 'customer',
      banned: false,
    });
    expect(registration.body.user).not.toHaveProperty('password');

    const cookie = sessionCookie(registration);
    const profile = await request(app.getHttpServer())
      .get('/trpc/user.me')
      .set('Cookie', cookie)
      .expect(200);

    expect(profile.body.result.data).toMatchObject({
      name: 'Test Customer',
      email: 'customer@example.com',
      role: 'customer',
      banned: false,
    });

    await request(app.getHttpServer()).get('/trpc/user.me').expect(401);
  });

  it('rejects weak passwords, duplicate emails, and invalid credentials', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/sign-up/email')
      .set('Origin', 'mobile://')
      .send({
        name: 'Weak Password',
        email: 'weak@example.com',
        password: 'short',
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/api/auth/sign-up/email')
      .set('Origin', 'mobile://')
      .send({
        name: 'First User',
        email: 'same@example.com',
        password: 'correct-horse-battery',
      })
      .expect(200);

    await request(app.getHttpServer())
      .post('/api/auth/sign-up/email')
      .set('Origin', 'mobile://')
      .send({
        name: 'Second User',
        email: 'SAME@example.com',
        password: 'correct-horse-battery',
      })
      .expect(422);

    const wrongPassword = await request(app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .set('Origin', 'mobile://')
      .send({ email: 'same@example.com', password: 'incorrect-password' })
      .expect(401);

    const unknownEmail = await request(app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .set('Origin', 'mobile://')
      .send({ email: 'unknown@example.com', password: 'incorrect-password' })
      .expect(401);

    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });

  it('supports independent sessions and revokes only the session being signed out', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/sign-up/email')
      .set('Origin', 'mobile://')
      .send({
        name: 'Multi Device',
        email: 'devices@example.com',
        password: 'correct-horse-battery',
      })
      .expect(200);

    const firstLogin = await request(app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .set('Origin', 'mobile://')
      .send({ email: 'devices@example.com', password: 'correct-horse-battery' })
      .expect(200);
    const secondLogin = await request(app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .set('Origin', 'mobile://')
      .send({ email: 'devices@example.com', password: 'correct-horse-battery' })
      .expect(200);

    const firstCookie = sessionCookie(firstLogin);
    const secondCookie = sessionCookie(secondLogin);

    await request(app.getHttpServer())
      .post('/api/auth/sign-out')
      .set('Origin', 'mobile://')
      .set('Cookie', firstCookie)
      .expect(200);

    await request(app.getHttpServer())
      .get('/trpc/user.me')
      .set('Cookie', firstCookie)
      .expect(401);
    await request(app.getHttpServer())
      .get('/trpc/user.me')
      .set('Cookie', secondCookie)
      .expect(200);
  });

  it('blocks banned users from signing in', async () => {
    const registration = await request(app.getHttpServer())
      .post('/api/auth/sign-up/email')
      .set('Origin', 'mobile://')
      .send({
        name: 'Banned User',
        email: 'banned@example.com',
        password: 'correct-horse-battery',
      })
      .expect(200);

    await database.db
      .update(user)
      .set({ banned: true })
      .where(eq(user.email, 'banned@example.com'));

    await request(app.getHttpServer())
      .get('/trpc/user.me')
      .set('Cookie', sessionCookie(registration))
      .expect(401);

    await request(app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .set('Origin', 'mobile://')
      .send({ email: 'banned@example.com', password: 'correct-horse-battery' })
      .expect(403);
  });

  it('prevents customers from using Better Auth admin endpoints', async () => {
    const registration = await request(app.getHttpServer())
      .post('/api/auth/sign-up/email')
      .set('Origin', 'mobile://')
      .send({
        name: 'Customer',
        email: 'customer@example.com',
        password: 'correct-horse-battery',
      })
      .expect(200);

    await request(app.getHttpServer())
      .get('/api/auth/admin/list-users')
      .set('Cookie', sessionCookie(registration))
      .expect(403);
  });
});
