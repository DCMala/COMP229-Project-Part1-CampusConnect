import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { randomBytes } from 'node:crypto';
const db = await MongoMemoryReplSet.create({ replSet: { count: 1 }, instanceOpts: [{ args: ['--nounixsocket', '--setParameter', 'diagnosticDataCollectionEnabled=false'] }], binary: { version: '7.0.24' } });
process.env.MONGODB_URI = db.getUri('campusconnect_test');
process.env.JWT_SECRET = randomBytes(48).toString('hex');
await import('../server/index.js');
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => { await db.stop(); process.exit(); });
