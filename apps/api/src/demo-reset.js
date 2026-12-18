// Reset manual da demonstração: npm run demo:reset -w api (com DEMO_MODE=true).
// Use com a API parada quando o banco é o local de .data/.
import { connect, disconnect } from './db.js';
import { resetDemo } from './demo.js';

await connect();
try {
  await resetDemo();
  console.log('Demonstração restaurada aos dados originais.');
} finally {
  await disconnect();
}
