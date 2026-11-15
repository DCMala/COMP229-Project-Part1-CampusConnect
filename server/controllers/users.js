import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { Report, User } from '../models/index.js';
import { fail } from '../middleware/http.js';

const profile = ({ id, name, email }) => ({ id, name, email });
const text = (value) => typeof value === 'string' ? value.trim() : '';
function session(user) {
  return {
    user: profile(user),
    token: jwt.sign({}, process.env.JWT_SECRET, {
      subject: user.id, issuer: 'campusconnect', algorithm: 'HS256', expiresIn: '2h'
    })
  };
}

async function hash(password) {
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    fail(400, 'Use a password of at least 8 characters and at most 72 bytes.');
  }
  return bcrypt.hash(password, 12);
}

export async function register(req, res) {
  const { name, email, password } = req.body ?? {};
  const user = await User.create({ name: text(name), email: text(email), passwordHash: await hash(password) });
  res.status(201).json(session(user));
}

export async function login(req, res) {
  const { email, password } = req.body ?? {};
  if (typeof password !== 'string' || Buffer.byteLength(password) > 72) fail(401, 'Incorrect email or password.');
  const user = await User.findOne({ email: text(email).toLowerCase() }).select('+passwordHash');
  if (!user || !await bcrypt.compare(password, user.passwordHash)) fail(401, 'Incorrect email or password.');
  res.json(session(user));
}

export function read(req, res) {
  res.json(profile(req.user));
}

export async function update(req, res) {
  const { name, email } = req.body ?? {};
  if (name === undefined && email === undefined) fail(400, 'Supply a name or email.');
  if (name !== undefined) req.user.name = text(name);
  if (email !== undefined) req.user.email = text(email);
  await req.user.save();
  res.json(profile(req.user));
}

export async function remove(req, res) {
  // A transaction keeps account and report removal atomic.
  await mongoose.connection.transaction(async (session) => {
    await Report.deleteMany({ owner: req.user.id }).session(session);
    await User.deleteOne({ _id: req.user.id }).session(session);
  });
  res.sendStatus(204);
}
