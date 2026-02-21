const request = require('supertest');
const app = require('../src/app');

const createAccount = async (name, email) => {
  const response = await request(app).post('/api/users').send({ name, email });
  return response.body;
};

const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

describe('Wallet API', () => {
  it('creates an account and funds it', async () => {
    const { token } = await createAccount('Alice', 'alice@example.com');

    const deposit = await request(app)
      .post('/api/accounts/fund')
      .set(authHeader(token))
      .send({ amount: 500 });

    expect(deposit.status).toBe(200);
    expect(deposit.body.balance).toBe(500);

    const profile = await request(app)
      .get('/api/accounts/me')
      .set(authHeader(token));

    expect(profile.body.user.balance).toBe(500);
    expect(profile.body.user.email).toBe('alice@example.com');
  });

  it('prevents withdrawals when balance is insufficient', async () => {
    const { token } = await createAccount('Brian', 'brian@example.com');

    await request(app)
      .post('/api/accounts/fund')
      .set(authHeader(token))
      .send({ amount: 100 });

    const withdraw = await request(app)
      .post('/api/accounts/withdraw')
      .set(authHeader(token))
      .send({ amount: 200 });

    expect(withdraw.status).toBe(400);
    expect(withdraw.body.message).toMatch(/Insufficient funds/);
  });

  it('transfers funds between accounts atomically', async () => {
    const alice = await createAccount('Carol', 'carol@example.com');
    const bob = await createAccount('Dana', 'dana@example.com');

    await request(app)
      .post('/api/accounts/fund')
      .set(authHeader(alice.token))
      .send({ amount: 300 });

    const transfer = await request(app)
      .post('/api/accounts/transfer')
      .set(authHeader(alice.token))
      .send({ amount: 180, targetEmail: 'dana@example.com' });

    expect(transfer.status).toBe(200);
    expect(transfer.body.from).toBe(120);
    expect(transfer.body.to).toBe(180);

    const bobProfile = await request(app)
      .get('/api/accounts/me')
      .set(authHeader(bob.token));

    expect(bobProfile.body.user.balance).toBe(180);
  });
});
