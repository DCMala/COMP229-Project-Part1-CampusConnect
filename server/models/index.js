import mongoose from 'mongoose';
import { categories, statuses, types } from '../../shared/options.js';

const string = (maxlength, minlength = 1) => ({ type: String, required: true, trim: true, minlength, maxlength });

const user = new mongoose.Schema({
  name: string(80, 2),
  sessionVersion: { type: Number, default: 0, select: false },
  email: { ...string(160), lowercase: true, unique: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  passwordHash: { ...string(100), select: false }
}, { timestamps: true });

const report = new mongoose.Schema({
  title: string(100, 3),
  description: string(1200, 10),
  location: string(120, 2),
  type: { type: String, enum: types, required: true },
  category: { type: String, enum: categories, required: true },
  status: { type: String, enum: statuses, default: 'Open', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

report.index({ createdAt: -1 });
report.index({ owner: 1, createdAt: -1 });

export const User = mongoose.model('User', user);
export const Report = mongoose.model('Report', report);
