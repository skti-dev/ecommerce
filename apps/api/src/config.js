import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const env = process.env;
export const isProd = env.NODE_ENV === 'production';
export const dataDir =
  env.DATA_DIR || fileURLToPath(new URL('../.data', import.meta.url));

const required = (name) => {
  if (!env[name]) throw new Error(`Defina ${name} em produção`);
  return env[name];
};

// Em desenvolvimento o segredo é gerado uma vez e guardado fora do git.
const devSecret = () => {
  const file = path.join(dataDir, 'jwt-secret');
  if (!existsSync(file)) {
    mkdirSync(dataDir, { recursive: true });
    writeFileSync(file, randomBytes(32).toString('hex'));
  }
  return readFileSync(file, 'utf8');
};

const r2 = {
  accountId: env.R2_ACCOUNT_ID,
  bucket: env.R2_BUCKET,
  accessKeyId: env.R2_ACCESS_KEY_ID,
  secretAccessKey: env.R2_SECRET_ACCESS_KEY,
  publicUrl: env.R2_PUBLIC_URL?.replace(/\/$/, ''),
};

export const config = {
  // PORT é definido pela hospedagem; em dev ele costuma ser a porta do front.
  port: Number(isProd ? env.PORT : env.API_PORT) || 8005,
  mongoUri: isProd ? required('MONGODB_URI') : env.MONGODB_URI,
  jwtSecret: isProd ? required('JWT_SECRET') : env.JWT_SECRET || devSecret(),
  webUrl: (isProd
    ? required('WEB_URL')
    : env.WEB_URL || 'http://localhost:5173'
  ).replace(/\/$/, ''),
  pix: {
    simulated: env.PIX_SIMULATED ? env.PIX_SIMULATED === 'true' : !isProd,
    key: env.PIX_KEY || 'loja@example.com',
    name: env.PIX_NAME || 'Loja Teste',
    city: env.PIX_CITY || 'Sao Paulo',
  },
  mail: env.GMAIL_USER &&
    env.GMAIL_PASS && { user: env.GMAIL_USER, pass: env.GMAIL_PASS },
  r2: Object.values(r2).every(Boolean) ? r2 : null,
};
