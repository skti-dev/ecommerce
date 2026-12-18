import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';

const dir = mkdtempSync(path.join(tmpdir(), 'loja-'));
Object.assign(process.env, {
  DATA_DIR: dir,
  NODE_ENV: 'test',
  MONGODB_URI: '',
  ADMIN_EMAIL: 'admin@example.com',
  ADMIN_PASSWORD: 'senha-de-teste',
  PIX_SIMULATED: 'true',
});

const { connect, disconnect } = await import('../src/db.js');
const { createApp } = await import('../src/app.js');
const { seedIfEmpty } = await import('../src/seed-data.js');
const { Image, Order, Product } = await import('../src/models.js');
const { crc16 } = await import('../src/lib/pix.js');
const { layout } = await import('../src/lib/mail.js');

let server, base, cookie;

const call = async (method, url, body, headers = {}) => {
  const res = await fetch(base + url, {
    method,
    headers: { 'content-type': 'application/json', ...headers },
    body: body && JSON.stringify(body),
  });
  const raw = await res.text();
  let json = null;
  try {
    json = JSON.parse(raw);
  } catch {}
  return { status: res.status, raw, json, headers: res.headers };
};
const asAdmin = (method, url, body) => call(method, url, body, { cookie });
const bySlug = (slug) => Product.findOne({ product_query_name: slug });

const CPF = '529.982.247-25';
const address = {
  cep: '01001-000', street: 'Praça da Sé', number: '1',
  city: 'São Paulo', state: 'SP',
};
const order = (cart, extra = {}) => ({
  cart,
  freightId: 'economico',
  costumer: {
    name: 'Maria Teste', email: 'maria@example.com',
    phone: '+55 (11) 99999-9999', cpf: CPF, address,
  },
  ...extra,
});

before(async () => {
  await connect();
  await seedIfEmpty();
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
  const login = await call('POST', '/login/auth', {
    email: 'admin@example.com', password: 'senha-de-teste',
  });
  cookie = login.headers.get('set-cookie').split(';')[0];
  assert.ok(!/password|\$2/.test(login.raw), 'login não devolve o hash');
});

after(async () => {
  server.close();
  await disconnect();
  rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
});

test('login malformado é recusado e o servidor continua de pé', async () => {
  assert.equal((await call('POST', '/login/auth', { email: { $ne: null } })).status, 400);
  assert.equal((await call('POST', '/login/auth')).status, 400);
  assert.equal(
    (await call('POST', '/login/auth', { email: 'admin@example.com', password: 'x' })).status,
    401
  );
  assert.equal((await call('GET', '/health')).status, 200);
});

test('rotas administrativas exigem login', async () => {
  const id = (await bySlug('fone-sem-fio')).id;
  for (const [method, url] of [
    ['GET', '/orders'], ['GET', '/coupons'], ['GET', '/products'], ['GET', '/images'],
    ['POST', '/products'], ['PUT', `/products/${id}`], ['DELETE', `/products/${id}`],
    ['DELETE', `/information/${id}`], ['DELETE', `/categories/${id}`],
    ['PUT', `/orders/${id}`], ['POST', '/images/upload'],
  ])
    assert.equal((await call(method, url)).status, 401, `${method} ${url}`);
  assert.equal((await asAdmin('GET', '/coupons')).status, 200);
});

test('preço, total e status vêm do servidor', async () => {
  const notebook = await bySlug('notebook-14-polegadas');
  const { status, json } = await call('POST', '/orders', {
    ...order([{ id: notebook.id, quantity: 1, price: 1 }], { coupon: 'TESTE10' }),
    totalPrice: 5,
    paymentStatus: 'approved',
  });
  assert.equal(status, 201);
  // 3299,90 - 5% = 3134,91 (arredondado); - 10% = 2821,42; + frete 14,90 + 3,50
  assert.equal(json.totalPrice, 2839.82);

  const saved = await Order.findOne({ orderNumber: json.orderNumber });
  assert.equal(saved.paymentStatus, 'pending');
  assert.match(saved.pixCode, /54072839\.825802BR/);
  assert.equal(saved.pixCode.slice(-4), crc16(saved.pixCode.slice(0, -4)));
  assert.equal((await bySlug('notebook-14-polegadas')).stock, notebook.stock - 1);
});

test('CRC do Pix bate com o valor de referência', () => {
  assert.equal(crc16('123456789'), '29B1');
});

test('pedido só aparece com o CPF certo, e o pagamento simulado aprova uma vez', async () => {
  const caneca = await bySlug('caneca-de-ceramica');
  const { json } = await call('POST', '/orders', order([{ id: caneca.id, quantity: 2 }]));
  const n = json.orderNumber;
  assert.equal((await call('GET', `/orders/number/${n}`)).status, 404);
  assert.equal((await call('POST', `/orders/verify/${n}`, { cpf: { $ne: '' } })).status, 400);
  assert.equal((await call('POST', `/orders/verify/${n}`, { cpf: '11144477735' })).status, 404);

  const seen = await call('POST', `/orders/verify/${n}`, { cpf: CPF });
  assert.equal(seen.json.canSimulatePayment, true);
  assert.match(seen.json.pixQrCode, /^data:image\/png/);

  const paid = await call('POST', `/orders/simulate-payment/${n}`, { cpf: CPF });
  assert.equal(paid.json.paymentStatus, 'approved');
  assert.equal(paid.json.pixCode, '');
  assert.equal((await call('POST', `/orders/simulate-payment/${n}`, { cpf: CPF })).status, 409);
});

test('estoque não fica negativo em compras simultâneas e volta no cancelamento', async () => {
  const vaso = await bySlug('vaso-com-planta');
  const results = await Promise.all(
    [1, 2, 3].map(() =>
      call('POST', '/orders', order([{ id: vaso.id, quantity: vaso.stock }]))
    )
  );
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409, 409]);
  assert.equal((await bySlug('vaso-com-planta')).stock, 0);

  const { orderNumber } = results.find((r) => r.status === 201).json;
  const { id } = await Order.findOne({ orderNumber });
  const canceled = {
    paymentStatus: 'canceled', deliveryStatus: 'canceled', orderStatus: 'canceled',
  };
  assert.equal((await asAdmin('PUT', `/orders/${id}`, canceled)).status, 200);
  assert.equal((await asAdmin('PUT', `/orders/${id}`, canceled)).status, 200);
  assert.equal((await bySlug('vaso-com-planta')).stock, vaso.stock);
});

test('painel muda o status do pedido, só com login e valores válidos', async () => {
  const fone = await bySlug('fone-sem-fio');
  const created = await call('POST', '/orders', order([{ id: fone.id, quantity: 1 }]));
  const { id } = await Order.findOne({ orderNumber: created.json.orderNumber });
  const shipped = {
    paymentStatus: 'approved', deliveryStatus: 'transit', orderStatus: 'ready',
  };
  assert.equal((await call('PUT', `/orders/${id}`, shipped)).status, 401);
  const bad = { ...shipped, deliveryStatus: 'perdido' };
  assert.equal((await asAdmin('PUT', `/orders/${id}`, bad)).status, 400);
  const res = await asAdmin('PUT', `/orders/${id}`, shipped);
  assert.equal(res.status, 200);
  assert.equal(res.json.deliveryStatus, 'transit');
  assert.equal((await Order.findById(id)).orderStatus, 'ready');
});

test('pedido inválido não mexe no estoque', async () => {
  const fone = await bySlug('fone-sem-fio');
  const cart = [{ id: fone.id, quantity: 1 }];
  for (const bad of [
    order([]),
    order([{ id: fone.id, quantity: -1 }]),
    order([...cart, ...cart]),
    order(cart, { freightId: 'gratis' }),
    order(cart, { costumer: { ...order(cart).costumer, cpf: '11111111111' } }),
    order(cart, { costumer: { ...order(cart).costumer, address: {} } }),
  ])
    assert.equal((await call('POST', '/orders', bad)).status, 400);
  assert.equal((await call('POST', '/orders', order(cart, { coupon: 'NAO' }))).status, 404);
  assert.equal((await bySlug('fone-sem-fio')).stock, fone.stock);
});

test('só avalia quem recebeu, e reavaliar não conta duas vezes', async () => {
  const kit = await bySlug('kit-de-canetas');
  const { json } = await call('POST', '/orders', order([{ id: kit.id, quantity: 1 }]));
  const rate = (rating) =>
    call('PUT', `/products/rate/${kit.id}`, {
      rating, orderNumber: json.orderNumber, cpf: CPF,
    });
  assert.equal((await rate(5)).status, 404);
  await Order.updateOne({ orderNumber: json.orderNumber }, { deliveryStatus: 'delivered' });
  assert.equal((await rate(5)).status, 200);
  assert.equal((await rate(3)).status, 200);
  const { rating, qtdRatings } = await bySlug('kit-de-canetas');
  assert.deepEqual([rating, qtdRatings], [3, 1]);
});

test('upload confere o conteúdo, não o nome', async () => {
  const send = async (bytes, name) => {
    const body = new FormData();
    body.append('file', new Blob([bytes]), name);
    const res = await fetch(`${base}/images/upload`, {
      method: 'POST', headers: { cookie }, body,
    });
    return { status: res.status, json: await res.json() };
  };
  assert.equal((await send('<script>alert(1)</script>', 'foto.png')).status, 400);
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );
  const { status, json } = await send(png, '../../x.php');
  assert.equal(status, 200);
  assert.match(json.name, /^[0-9a-f-]{36}\.png$/);
  const url = base.replace('/api', `/uploads/${json.name}`);
  assert.equal((await fetch(url)).headers.get('content-type'), 'image/png');
  assert.equal((await asAdmin('DELETE', `/images/delete/${json.name}`)).status, 200);
  assert.equal((await fetch(url)).status, 404);
});

test('imagens originais da loja não podem ser excluídas', async () => {
  const { json } = await asAdmin('GET', '/images');
  const original = json.files.find(({ name }) => name === 'banner.jpg');
  assert.equal(original?.protected, true);
  const res = await asAdmin('DELETE', '/images/delete/banner.jpg');
  assert.equal(res.status, 403);
  assert.match(res.json.message, /original/);
  assert.ok(await Image.exists({ name: 'banner.jpg' }));
  const url = base.replace('/api', '/uploads/banner.jpg');
  assert.equal((await fetch(url)).status, 200);
});

test('nome do cliente é escapado no e-mail', () => {
  const html = layout(
    { costumer: { name: '<a href=x>oi</a>' }, orderNumber: '1' }, '', 'success'
  );
  assert.ok(!html.includes('<a href=x>'));
});

test('login é bloqueado depois de muitas tentativas', async () => {
  const codes = [];
  for (let i = 0; i < 12; i++)
    codes.push((await call('POST', '/login/auth', { email: 'a', password: 'b' })).status);
  assert.equal(codes.at(-1), 429);
});

test('WhatsApp é opcional no pedido, mas se vier precisa ser válido', async () => {
  const { _id } = await bySlug('notebook-14-polegadas');
  const cart = [{ id: String(_id), quantity: 1 }];
  const without = order(cart);
  without.costumer = { ...without.costumer, phone: '' };
  assert.equal((await call('POST', '/orders', without)).status, 201);
  delete without.costumer.phone;
  assert.equal((await call('POST', '/orders', without)).status, 201);
  without.costumer.phone = '119';
  assert.equal((await call('POST', '/orders', without)).status, 400);
});

test('loja de teste lista os cupons para o checkout', async () => {
  const { json } = await call('GET', '/coupons/available');
  assert.ok(Array.isArray(json) && json.length > 0);
  assert.deepEqual(Object.keys(json[0]).sort(), ['discount_percentage', 'label']);
});
