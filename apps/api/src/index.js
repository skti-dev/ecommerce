import { createApp } from './app.js';
import { config } from './config.js';
import { connect, disconnect } from './db.js';
import { prepareDemo, scheduleDemoReset } from './demo.js';
import { seedIfEmpty } from './seed-data.js';

await connect();
if (config.demo) await prepareDemo();
else if (!config.mongoUri) await seedIfEmpty();
if (config.demo) {
  scheduleDemoReset();
  console.log(
    `Modo demonstração: login ${config.demo.email}; ` +
      `reset diário às ${config.demo.time} (${config.demo.timeZone})`
  );
}

console.log(
  config.mail
    ? `E-mails: ${config.mail.provider}, remetente ${config.mail.from}`
    : 'E-mails: desligados (defina RESEND_API_KEY para enviar)'
);

const server = createApp().listen(config.port, () =>
  console.log(`API em http://localhost:${config.port}/api`)
);

for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => {
    server.close();
    disconnect().finally(() => process.exit(0));
  });
