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
await mongoose.connect(process.env.MONGODB_URI);
try {
  await Promise.all([User.init(), Report.init()]);
  const passwordHash = await bcrypt.hash('CampusDemo2026!', 12);
  const user = await User.findOneAndUpdate({ email: 'demo@campusconnect.example' }, {
    $setOnInsert: { name: 'Campus Demo', passwordHash }
  }, { upsert: true, new: true, runValidators: true });
  for (const report of samples) {
    await Report.updateOne({ owner: user.id, title: report.title }, { $setOnInsert: report }, { upsert: true, runValidators: true });
  }
  console.log('Demo reports ready. Sign in as demo@campusconnect.example with CampusDemo2026!');
} finally {
  await mongoose.disconnect();
}
