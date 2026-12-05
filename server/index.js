import 'dotenv/config';
import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { app } from './app.js';
import { connect } from './db.js';
await connect();
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
if (existsSync(dist)) {
  app.use(express.static(dist, { setHeaders(res, path) { if (path.includes('/assets/')) res.set('Cache-Control', 'public,max-age=31536000,immutable'); } }));
  app.get('/{*path}', (req, res) => res.sendFile(dist + 'index.html'));
}
app.listen(process.env.PORT || 3000, '0.0.0.0', () => console.log('CampusConnect ready on port ' + (process.env.PORT || 3000)));
