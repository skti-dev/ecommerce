import { createApp } from './app.js';
import { config } from './config.js';
import { connect, disconnect } from './db.js';
import { seedIfEmpty } from './seed-data.js';

await connect();
if (!config.mongoUri) await seedIfEmpty();

const server = createApp().listen(config.port, () =>
  console.log(`API em http://localhost:${config.port}/api`)
);

for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => {
    server.close();
    disconnect().finally(() => process.exit(0));
  });
