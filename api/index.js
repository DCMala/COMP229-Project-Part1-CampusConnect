import { app } from '../server/app.js';
import { connect } from '../server/db.js';
export default async function handler(req, res) {
  try { await connect(); } catch { return res.status(503).json({ message: 'Database connection unavailable. Please try again.' }); }
  return app(req, res);
}
