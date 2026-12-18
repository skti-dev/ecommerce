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

// Modo demonstração: só com DEMO_MODE=true, nunca por padrão.
const demo = () => {
  const time = env.DEMO_RESET_TIME || '03:00';
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
    throw new Error('DEMO_RESET_TIME deve estar no formato HH:MM');
  const timeZone = env.DEMO_TIMEZONE || 'America/Sao_Paulo';
  new Intl.DateTimeFormat('pt-BR', { timeZone }); // fuso inválido falha aqui
  const email = (env.DEMO_ADMIN_EMAIL || 'visitante@example.com').toLowerCase();
  if (email === (env.ADMIN_EMAIL || 'admin@example.com').toLowerCase())
    throw new Error('DEMO_ADMIN_EMAIL precisa ser diferente de ADMIN_EMAIL');
  return {
    email,
    password: env.DEMO_ADMIN_PASSWORD || 'demonstracao',
    time,
    timeZone,
    maxImages: Number(env.DEMO_MAX_IMAGES) || 30,
    // Envios ao bucket por dia, contando os que forem apagados depois.
    maxUploadsPerDay: Number(env.DEMO_MAX_UPLOADS_PER_DAY) || 60,
    // Abaixo do plano grátis do Resend (100 por dia).
    maxEmailsPerDay: Number(env.DEMO_MAX_EMAILS_PER_DAY) || 80,
  };
};

// E-mails de pedido: Resend com RESEND_API_KEY; sem ela, Ethereal (caixa de
// teste falsa) fora de produção. Nos testes não há rede: nada é enviado.
// Na demonstração os envios têm limite diário (veja lib/mail.js).
// Painéis de hospedagem guardam as aspas coladas junto: "Loja <a@b.com>" vira inválido.
const unquote = (value) => value?.trim().replace(/^(['"])(.*)\1$/, '$2').trim();

const mail = () => {
  if (env.NODE_ENV === 'test') return null;
  const given = unquote(env.MAIL_FROM);
  const apiKey = unquote(env.RESEND_API_KEY);
  if (apiKey)
    return { provider: 'resend', apiKey, from: given || 'Folha & Fio <onboarding@resend.dev>' };
  if (isProd) return null;
  return { provider: 'ethereal', from: given || 'Folha & Fio <loja@example.com>' };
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
    name: env.PIX_NAME || 'Folha & Fio',
    city: env.PIX_CITY || 'Sao Paulo',
  },
  mail: mail(),
  r2: Object.values(r2).every(Boolean) ? r2 : null,
  demo: env.DEMO_MODE === 'true' ? demo() : null,
};
