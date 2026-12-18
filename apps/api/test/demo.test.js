import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';

const dir = mkdtempSync(path.join(tmpdir(), 'loja-demo-'));
Object.assign(process.env, {
  DATA_DIR: dir,
  NODE_ENV: 'test',
  MONGODB_URI: '',
  ADMIN_EMAIL: 'admin@example.com',
  ADMIN_PASSWORD: 'senha-de-teste',
  DEMO_MODE: 'true',
  DEMO_ADMIN_EMAIL: 'visitante@example.com',
  DEMO_ADMIN_PASSWORD: 'senha-demo',
  DEMO_RESET_TIME: '03:00',
  DEMO_TIMEZONE: 'America/Sao_Paulo',
  DEMO_MAX_UPLOADS_PER_DAY: '3',
  RESEND_API_KEY: 're_nao_usada',
});

const { config } = await import('../src/config.js');
const { connect, disconnect } = await import('../src/db.js');
const { createApp } = await import('../src/app.js');
const { seedIfEmpty } = await import('../src/seed-data.js');
const { ensureDemoUser, nextResetAt, prepareDemo, resetDemo } = await import(
  '../src/demo.js'
);
const { uploadsDir } = await import('../src/lib/storage.js');
const { isTestAddress } = await import('../src/lib/mail.js');
const { dailyLimit } = await import('../src/lib/daily.js');
const models = await import('../src/models.js');
const { Coupon, Image, Order, Product, User } = models;

let server, base;

const login = async (email, password) => {
  const res = await fetch(`${base}/login/auth`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return res.ok ? res.headers.get('set-cookie').split(';')[0] : null;
};
const visitor = () => login('visitante@example.com', 'senha-demo');

// PNG 1x1 válido
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);
const upload = (cookie) => {
  const body = new FormData();
  body.append('file', new Blob([PNG]), 'foto.png');
  return fetch(`${base}/images/upload`, { method: 'POST', body, headers: { cookie } });
};

// Retrato do banco e do disco, para comparar antes e depois do reset.
const snapshot = async () => {
  const counts = {};
  for (const [name, model] of Object.entries(models))
    if (model?.countDocuments) counts[name] = await model.countDocuments();
  const products = (await Product.find().sort({ product_query_name: 1 }).lean()).map(
    ({ product_name, product_query_name, price, stock }) =>
      ({ product_name, product_query_name, price, stock })
  );
  return { counts, products, files: readdirSync(uploadsDir).sort() };
};

before(async () => {
  await connect();
  await seedIfEmpty();
  await ensureDemoUser();
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  server.close();
  await disconnect();
  rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
});

test('próximo reset é às 03:00 de São Paulo', () => {
  const opts = { time: '03:00', timeZone: 'America/Sao_Paulo' };
  const at = (iso) => nextResetAt(new Date(iso), opts).toISOString();
  assert.equal(at('2026-12-17T05:59:00Z'), '2026-12-17T06:00:00.000Z');
  assert.equal(at('2026-12-17T06:00:00Z'), '2026-12-18T06:00:00.000Z');
  assert.equal(at('2026-12-31T23:00:00Z'), '2027-01-01T06:00:00.000Z');
  // Fuso com horário de verão: 03:00 em Nova York muda de offset em março.
  const ny = { time: '03:00', timeZone: 'America/New_York' };
  assert.equal(
    nextResetAt(new Date('2026-03-09T00:00:00Z'), ny).toISOString(),
    '2026-03-09T07:00:00.000Z'
  );
});

test('/api/demo mostra só as credenciais de demonstração', async () => {
  const res = await fetch(`${base}/demo`);
  const json = await res.json();
  assert.equal(json.enabled, true);
  assert.equal(json.email, 'visitante@example.com');
  assert.equal(json.password, 'senha-demo');
  assert.equal(json.resetTime, '03:00');
  assert.ok(new Date(json.nextResetAt) > new Date());
  assert.ok(!JSON.stringify(json).includes('senha-de-teste'));
  assert.ok(await visitor(), 'visitante entra no painel');
});

test('e-mails nunca vão para os domínios de teste do botão "Gerar"', () => {
  for (const to of ['ana.silva@example.com', 'X@EXAMPLE.ORG', 'a@loja.test', 'b@sub.example.net'])
    assert.ok(isTestAddress(to), to);
  for (const to of ['ana@gmail.com', 'a@example.com.br', 'a@notexample.com'])
    assert.ok(!isTestAddress(to), to);
});

test('limite diário conta e para no máximo', () => {
  const limit = dailyLimit(2);
  assert.deepEqual([limit.take(), limit.take(), limit.take()], [true, true, false]);
  assert.equal(limit.left, 0);
});

test('na demonstração o número de imagens enviadas é limitado (originais não contam)', async () => {
  const cookie = await visitor();
  const before = await Image.countDocuments({ protected: { $ne: true } });
  assert.ok(await Image.exists({ protected: true }), 'seed marca as originais');
  let sent;
  config.demo.maxImages = before + 1;
  try {
    const first = await upload(cookie);
    assert.equal(first.status, 200);
    sent = (await first.json()).name;
    const res = await upload(cookie);
    assert.equal(res.status, 429);
    assert.match((await res.json()).message, /03:00/);
  } finally {
    config.demo.maxImages = 30;
    if (sent)
      await fetch(`${base}/images/delete/${sent}`, { method: 'DELETE', headers: { cookie } });
  }
});

test('reset apaga o que o visitante mudou e recria os dados originais', async () => {
  const original = await snapshot();
  const cookie = await visitor();

  // Visitante bagunça: envia imagem, apaga produto, cria cupom, muda preço.
  const sent = await (await upload(cookie)).json();
  assert.ok(existsSync(path.join(uploadsDir, sent.name)));
  const [first, second] = await Product.find();
  await fetch(`${base}/products/${first.id}`, { method: 'DELETE', headers: { cookie } });
  await Product.updateOne({ _id: second.id }, { price: 1 });
  await Coupon.create({ label: 'GRATIS', discount_percentage: 100 });
  await User.create({ email: 'intruso@example.com', password: 'x' });
  assert.notDeepEqual(await snapshot(), original);

  assert.equal(await resetDemo(), true);

  const restored = await snapshot();
  assert.deepEqual(restored, original);
  assert.ok(!existsSync(path.join(uploadsDir, sent.name)), 'upload apagado do disco');
  assert.equal(await Order.countDocuments(), 0);
  assert.deepEqual(
    (await User.find().sort({ email: 1 })).map((u) => u.email),
    ['admin@example.com', 'visitante@example.com']
  );

  // Sessões antigas caem; as duas contas entram de novo.
  const res = await fetch(`${base}/login/active-session`, { headers: { cookie } });
  assert.equal(res.status, 401);
  assert.ok(await visitor());
  assert.ok(await login('admin@example.com', 'senha-de-teste'));
});

test('demo com usuários mas sem loja (seed que falhou) se recria na subida', async () => {
  const { Information } = models;
  await Information.deleteMany({});
  await Product.deleteMany({});
  assert.ok(await User.exists({}));
  await prepareDemo();
  assert.ok(await Information.exists({}));
  assert.equal(await Product.countDocuments(), 8);
  assert.ok(await login('visitante@example.com', 'senha-demo'));
  assert.ok(await login('admin@example.com', 'senha-de-teste'));
});

test('sem DEMO_MODE o reset é recusado', async () => {
  const saved = config.demo;
  config.demo = null;
  try {
    await assert.rejects(resetDemo(), /DEMO_MODE/);
    assert.equal((await (await fetch(`${base}/demo`)).json()).enabled, false);
  } finally {
    config.demo = saved;
  }
});

test('na demonstração os envios de imagem por dia são limitados', async () => {
  const cookie = await visitor();
  const sent = [];
  let refused;
  try {
    for (let i = 0; i < 5 && !refused; i++) {
      const res = await upload(cookie);
      if (res.status === 200) sent.push((await res.json()).name);
      else refused = res;
    }
    assert.equal(refused?.status, 429);
    assert.match((await refused.json()).message, /limite de envios/);
  } finally {
    for (const name of sent)
      await fetch(`${base}/images/delete/${name}`, { method: 'DELETE', headers: { cookie } });
  }
});
