import 'dotenv/config';
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const base = process.env.TEST_API_URL ?? 'http://127.0.0.1:' + (process.env.PORT ?? 3000);
async function call(path, expected, { token, method = 'GET', data } = {}) {
  const response = await fetch(base + '/api' + path, {
    method,
    headers: { ...(token && { Authorization: 'Bearer ' + token }), ...(data && { 'Content-Type': 'application/json' }) },
    body: data && JSON.stringify(data),
    signal: AbortSignal.timeout(7000)
  });
  const result = response.status === 204 ? undefined : await response.json();
  assert.equal(response.status, expected, method + ' ' + path + ' ' + JSON.stringify(result));
  return result;
}

test('MongoDB connection, user CRUD, JWT and report CRUD', async t => {
  const accounts = [];
  t.after(async () => {
    for (const token of accounts) {
      const response = await fetch(base + '/api/users/me', { method: 'DELETE', headers: { Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(7000) });
      assert.ok([204, 401].includes(response.status));
    }
  });
  const email = randomUUID() + '@example.test';
  const credentials = { name: 'Work Test', email, password: 'ValidTestPassword!' };
  let owner, other, report;
  const draft = { title: 'USB [Adapter] ' + randomUUID(), description: 'Silver adapter near the desk.', location: 'Room 204', type: 'Lost', category: 'Electronics' };
  await t.test('database health and user registration', async () => {
    assert.equal((await call('/health', 200)).database, 'connected');
    owner = await call('/users', 201, { method: 'POST', data: credentials });
    accounts.push(owner.token);
    other = await call('/users', 201, { method: 'POST', data: { ...credentials, email: randomUUID() + '@example.test' } });
    accounts.push(other.token);
    assert.equal(owner.user.email, email);
    assert.deepEqual(Object.keys(owner.user).sort(), ['email', 'id', 'name']);
    await call('/users', 409, { method: 'POST', data: credentials });
  });
  await t.test('signin, JWT rejection and profile update', async () => {
    await call('/auth/login', 401, { method: 'POST', data: { ...credentials, password: 'wrong' } });
    const login = await call('/auth/login', 200, { method: 'POST', data: credentials });
    assert.equal((await call('/users/me', 200, { token: login.token })).id, owner.user.id);
    await call('/users/me', 401, { token: 'invalid' });
    assert.equal((await call('/users/me', 200, { token: owner.token, method: 'PATCH', data: { name: 'Updated Tester' } })).name, 'Updated Tester');
  });
  await t.test('report creation, validation, public search and private listings', async () => {
    await call('/reports', 401, { method: 'POST', data: draft });
    await call('/reports', 400, { method: 'POST', token: owner.token, data: { ...draft, category: 'Invalid' } });
    report = await call('/reports', 201, { method: 'POST', token: owner.token, data: { ...draft, owner: other.user.id } });
    assert.equal(report.owner, owner.user.id);
    assert.equal((await call('/reports/' + report._id, 200)).owner.name, 'Updated Tester');
    const params = new URLSearchParams({ q: draft.title, type: 'Lost', category: 'Electronics', status: 'Open' });
    assert.equal((await call('/reports?' + params, 200)).reports[0]._id, report._id);
    assert.equal((await call('/reports/mine', 200, { token: owner.token })).reports.length, 1);
    assert.equal((await call('/reports/mine', 200, { token: other.token })).reports.length, 0);
  });
  await t.test('owner-only update and delete', async () => {
    const path = '/reports/' + report._id;
    await call(path, 403, { method: 'PATCH', token: other.token, data: { status: 'Resolved' } });
    await call(path, 403, { method: 'DELETE', token: other.token });
    assert.equal((await call(path, 200, { method: 'PATCH', token: owner.token, data: { status: 'Resolved' } })).status, 'Resolved');
    await call(path, 204, { method: 'DELETE', token: owner.token });
    await call(path, 404);
  });
  await t.test('authenticated directory privacy and logout revocation', async () => {
    await call('/users', 401);
    const directory = await call('/users', 200, { token: other.token });
    assert.ok(directory.users.some(user => user.id === other.user.id));
    assert.ok(directory.users.every(user => Object.keys(user).sort().join(',') === 'id,name'));
    await call('/users?page=-1', 400, { token: other.token });
    const login = await call('/auth/login', 200, { method: 'POST', data: credentials });
    await call('/auth/logout', 204, { method: 'POST', token: login.token });
    await call('/users/me', 401, { token: login.token });
    await call('/users/me', 401, { token: owner.token });
    owner = await call('/auth/login', 200, { method: 'POST', data: credentials });
    accounts.push(owner.token);
  });
  await t.test('account deletion removes reports and invalidates account access', async () => {
    const created = await call('/reports', 201, { method: 'POST', token: owner.token, data: draft });
    await call('/users/me', 204, { token: owner.token, method: 'DELETE' });
    await call('/users/me', 401, { token: owner.token });
    await call('/reports/' + created._id, 404);
  });
});
