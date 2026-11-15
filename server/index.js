import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { api } from './routes/index.js';
import { errors } from './middleware/http.js';
import { Report, User } from './models/index.js';

const { MONGODB_URI, JWT_SECRET, PORT = 3000 } = process.env;
if (!MONGODB_URI || !JWT_SECRET || Buffer.byteLength(JWT_SECRET) < 32) {
  throw new Error('Set MONGODB_URI and JWT_SECRET (minimum 32 bytes) in .env.');
}

mongoose.set('bufferCommands', false);
await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
await Promise.all([User.init(), Report.init()]);

const app = express();
app.disable('x-powered-by');
app.use('/api', express.json({ limit: '16kb' }), api);
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get('/{*path}', (req, res) => res.sendFile(dist + 'index.html'));
}
app.use(errors);
app.listen(PORT, '127.0.0.1', () => console.log('CampusConnect ready at http://localhost:' + PORT));
