import mongoose from 'mongoose';
import { User, Report } from './models/index.js';
let connection;
export async function connect() {
  if (!process.env.MONGODB_URI || Buffer.byteLength(process.env.JWT_SECRET ?? '') < 32) throw new Error('Configure MONGODB_URI and JWT_SECRET (32 bytes minimum).');
  mongoose.set('bufferCommands', false);
  if (!connection) connection = mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000, maxPoolSize: 5 }).then(async () => { await Promise.all([User.init(), Report.init()]); }).catch(e => { connection = undefined; throw e; });
  return connection;
}
