import { rm } from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { config } from './config.js';
import { storage, uploadsDir } from './lib/storage.js';
import { Image, Information, User } from './models.js';
import { seedIfEmpty } from './seed-data.js';

// Partes de data e hora de um instante, no fuso pedido.
const zoned = (date, timeZone) =>
  Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric',
      day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
    })
      .formatToParts(date)
      .filter(({ type }) => type !== 'literal')
      .map(({ type, value }) => [type, Number(value)])
  );

// Quanto o relógio do fuso está à frente do UTC naquele instante.
const offset = (ms, timeZone) => {
  const p = zoned(new Date(ms), timeZone);
  const wall = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return wall - (ms - (ms % 1000));
};

// Próximo horário HH:MM no fuso da demonstração, estritamente depois de `now`.
export const nextResetAt = (now = new Date(), { time, timeZone } = config.demo) => {
  const [hour, minute] = time.split(':').map(Number);
  const today = zoned(now, timeZone);
  for (let day = 0; day < 3; day++) {
    const wall = Date.UTC(today.year, today.month - 1, today.day + day, hour, minute);
    let at = wall - offset(wall, timeZone);
    at = wall - offset(at, timeZone); // corrige se o fuso muda nesse dia
    if (at > now.getTime()) return new Date(at);
  }
};

// Conta de visitante: senha sempre a do ambiente, recriada a cada reset.
export const ensureDemoUser = async () => {
  const { email, password } = config.demo;
  await User.findOneAndUpdate(
    { email },
    { email, password: await bcrypt.hash(password, 10) },
    { upsert: true }
  );
};

// Na subida: a marca do seed é "existe usuário", e a conta de visitante sempre
// existe. Sem a configuração da loja, a demo está vazia ou pela metade (um seed
// que falhou, por exemplo): faz o mesmo reset da madrugada.
export const prepareDemo = async () => {
  if (await Information.exists({})) await seedIfEmpty();
  else await resetDemo();
  await ensureDemoUser();
};

let resetting = false;
export const isResetting = () => resetting;

// Apaga tudo (banco e imagens enviadas) e recria os dados de teste.
export const resetDemo = async () => {
  if (!config.demo) throw new Error('Reset recusado: DEMO_MODE não está ligado');
  if (resetting) return false;
  resetting = true;
  try {
    const images = await Image.find().select('name').lean();
    for (const model of Object.values(mongoose.models)) await model.deleteMany({});
    if (config.r2) {
      // No R2 só sai o que o banco conhecia; o bucket não é listado nem esvaziado.
      for (const { name } of images)
        await storage.remove(name).catch((err) =>
          console.error(`Reset: não removi ${name} do R2`, err.message)
        );
    } else {
      await rm(uploadsDir, { recursive: true, force: true, maxRetries: 3 });
    }
    await seedIfEmpty();
    await ensureDemoUser();
    return true;
  } finally {
    resetting = false;
  }
};

// Agendador simples: um setTimeout até o próximo horário, refeito a cada rodada.
export const scheduleDemoReset = () => {
  let timer;
  const plan = () => {
    // Um minuto de folga: se o timer disparar adiantado, não repete o mesmo dia.
    const at = nextResetAt(new Date(Date.now() + 60_000));
    timer = setTimeout(async () => {
      try {
        await resetDemo();
        console.log('Demonstração restaurada aos dados originais');
      } catch (err) {
        console.error('Falha ao restaurar a demonstração', err);
      }
      plan();
    }, at - Date.now());
    timer.unref?.();
  };
  plan();
  return () => clearTimeout(timer);
};

export const demoInfo = () =>
  config.demo
    ? {
        enabled: true,
        email: config.demo.email,
        password: config.demo.password,
        resetTime: config.demo.time,
        timeZone: config.demo.timeZone,
        nextResetAt: nextResetAt(),
        emails: Boolean(config.mail),
      }
    : { enabled: false };
