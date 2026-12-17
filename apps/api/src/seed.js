import { connect, disconnect } from './db.js';
import { seedIfEmpty } from './seed-data.js';

await connect();
if (!(await seedIfEmpty()))
  console.log('O banco já tem dados: nada foi alterado.');
await disconnect();
