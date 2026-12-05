import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

export function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

export async function authenticate(req, res, next) {
  const token = /^Bearer (\S+)$/i.exec(req.get('Authorization') ?? '')?.[1];
  if (!token) fail(401, 'Sign in to continue.');
  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'], issuer: 'campusconnect' });
  } catch {
    fail(401, 'Your session is invalid or expired. Sign in again.');
  }
  req.user = await User.findById(claims.sub).select('+sessionVersion');
  if (!req.user) fail(401, 'This account is unavailable.');
  if ((claims.version ?? 0) !== req.user.sessionVersion) fail(401, 'Your session has ended. Sign in again.');
  next();
}

export function errors(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.code === 11000) return res.status(409).json({ message: 'That email is already registered.' });
  if (error.name === 'ValidationError') {
    const field = Object.keys(error.errors)[0];
    return res.status(400).json({ message: 'Check the ' + field + ' field.' });
  }
  if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid resource ID.' });
  const status = error.status >= 400 && error.status < 500 ? error.status : 500;
  if (status === 500) console.error(error);
  res.status(status).json({ message: status === 500 ? 'Something went wrong.' : error.message });
}
