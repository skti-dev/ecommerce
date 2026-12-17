import { mkdirSync } from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { config, dataDir } from './config.js';

let local;

// Sem MONGODB_URI sobe um MongoDB local com os dados em .data/db.
export const connect = async () => {
  let uri = config.mongoUri;
  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const dbPath = path.join(dataDir, 'db');
    mkdirSync(dbPath, { recursive: true });
    local = await MongoMemoryServer.create({
      binary: { version: '7.0.24' }, // a série 8 não abre no Windows 10
      instance: { dbPath, storageEngine: 'wiredTiger', dbName: 'loja' },
    });
    uri = local.getUri('loja');
  }
  await mongoose.connect(uri);
};

export const disconnect = async () => {
  await mongoose.disconnect();
  await local?.stop({ doCleanup: false });
};
