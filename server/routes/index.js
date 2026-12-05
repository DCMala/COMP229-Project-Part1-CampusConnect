import { Router } from 'express';
import * as users from '../controllers/users.js';
import * as reports from '../controllers/reports.js';
import { authenticate, fail } from '../middleware/http.js';
import mongoose from 'mongoose';

export const api = Router();
api.get('/health', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ database: ready ? 'connected' : 'unavailable' });
});
api.post('/users', users.register);
api.get('/users', authenticate, users.list);
api.post('/auth/logout', authenticate, users.logout);
api.post('/auth/login', users.login);
api.route('/users/me').all(authenticate).get(users.read).patch(users.update).delete(users.remove);
api.route('/reports').get(reports.list).post(authenticate, reports.create);
api.get('/reports/mine', authenticate, reports.mine);
api.route('/reports/:id').get(reports.read).patch(authenticate, reports.update).delete(authenticate, reports.remove);
api.use(() => fail(404, 'API endpoint not found.'));
