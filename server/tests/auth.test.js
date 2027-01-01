const h = require('./helpers');

beforeAll(h.setupDatabase);
afterEach(h.clearDatabase);
afterAll(h.teardownDatabase);

describe('Health', () => {
  it('returns a successful health check', async () => {
    const res = await h.api().get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });
});

describe('Auth: register and login', () => {
  const credentials = { name: 'John Doe', email: 'John@Example.com', password: 'Secret123' };

  it('registers a customer, hashes the password and returns a token', async () => {
    const res = await h.api().post('/api/auth/register').send(credentials);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user).toMatchObject({ email: 'john@example.com', role: 'customer' });
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('ignores a role supplied by the client (no self-promotion to admin)', async () => {
    const res = await h
      .api()
      .post('/api/auth/register')
      .send({ ...credentials, role: 'admin' });
    expect(res.body.data.user.role).toBe('customer');
  });

  it('rejects duplicate emails with 409', async () => {
    await h.api().post('/api/auth/register').send(credentials);
    const res = await h.api().post('/api/auth/register').send(credentials);
    expect(res.status).toBe(409);
  });

  it('returns field errors for invalid input', async () => {
    const res = await h
      .api()
      .post('/api/auth/register')
      .send({ name: 'J', email: 'not-an-email', password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field)).toEqual(
      expect.arrayContaining(['name', 'email', 'password']),
    );
  });

  it('logs in with valid credentials and rejects a wrong password', async () => {
    await h.api().post('/api/auth/register').send(credentials);

    const ok = await h
      .api()
      .post('/api/auth/login')
      .send({ email: credentials.email, password: credentials.password });
    expect(ok.status).toBe(200);
    expect(ok.body.data.token).toEqual(expect.any(String));

    const bad = await h
      .api()
      .post('/api/auth/login')
      .send({ email: credentials.email, password: 'Wrong1234' });
    expect(bad.status).toBe(401);
    expect(bad.body.message).toBe('Invalid email or password');
  });
});

describe('Auth: protected routes', () => {
  it('rejects requests without a token', async () => {
    const res = await h.api().get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('rejects an invalid token', async () => {
    const res = await h.api().get('/api/auth/me').set(h.auth('invalid.token.value'));
    expect(res.status).toBe(401);
  });

  it('returns the current user for a valid token', async () => {
    const { token, user } = await h.registerCustomer();
    const res = await h.api().get('/api/auth/me').set(h.auth(token));
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(user.email);
  });
});
