import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Report, User } from '../server/models/index.js';

const samples = [
  { title: 'Graphite wireless earbuds', location: 'Student Centre · second floor', type: 'Lost', category: 'Electronics', description: 'Earbuds in a graphite charging case, last seen beside the study booths.' },
  { title: 'Blue lanyard with keys', location: 'Library · main entrance', type: 'Found', category: 'Keys', description: 'A blue lanyard with two keys was found near the front entrance.' },
  { title: 'Black canvas backpack', location: 'Building A · room 204', type: 'Lost', category: 'Bags', description: 'Small canvas backpack left by the back row after the afternoon class.' }
];
if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in .env.');
const { SEED_EMAIL, SEED_PASSWORD } = process.env;
if (!SEED_EMAIL || typeof SEED_PASSWORD !== 'string' || SEED_PASSWORD.length < 8 || Buffer.byteLength(SEED_PASSWORD) > 72) throw new Error('For local seed data, set SEED_EMAIL and SEED_PASSWORD (8 characters minimum, 72 bytes maximum).');
await mongoose.connect(process.env.MONGODB_URI);
try {
  await Promise.all([User.init(), Report.init()]);
  const passwordHash = await bcrypt.hash(SEED_PASSWORD, 12);
  const user = await User.findOneAndUpdate({ email: SEED_EMAIL.trim().toLowerCase() }, {
    $setOnInsert: { name: 'Campus Demo', passwordHash }
  }, { upsert: true, new: true, runValidators: true });
  for (const report of samples) {
    await Report.updateOne({ owner: user.id, title: report.title }, { $setOnInsert: report }, { upsert: true, runValidators: true });
  }
  console.log('Fictional demo reports ready for your configured seed account.');
} finally {
  await mongoose.disconnect();
}
