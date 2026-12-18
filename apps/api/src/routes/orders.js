import { randomInt } from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { PICKUP, quote } from '../lib/freight.js';
import { HttpError, admin, limit, notFound, parse } from '../lib/http.js';
import { orderReceived, orderUpdated } from '../lib/mail.js';
import { brl, toCents, totals, unitCents } from '../lib/money.js';
import { pixCode, pixQrCode } from '../lib/pix.js';
import {
  Coupon, DELIVERY, Information, ORDER, Order, PAYMENT, Product,
} from '../models.js';

const MIN_PRODUCTS_CENTS = 500;

const cpfIsValid = (cpf) => {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
  const digit = (length) => {
    let sum = 0;
    for (let i = 0; i < length; i++) sum += cpf[i] * (length + 1 - i);
    return ((sum * 10) % 11) % 10;
  };
  return digit(9) === +cpf[9] && digit(10) === +cpf[10];
};

const onlyDigits = z.string().max(30).transform((v) => v.replace(/\D/g, ''));
const cep = onlyDigits.refine((v) => /^\d{8}$/.test(v), 'CEP inválido');
const text = z.string().trim().max(200);
const cartSchema = z
  .array(
    z.object({
      id: z.string().regex(/^[0-9a-f]{24}$/),
      quantity: z.number().int().min(1).max(999),
    })
  )
  .min(1)
  .max(50)
  .refine((c) => new Set(c.map((i) => i.id)).size === c.length, 'item repetido');

// Só estes campos são lidos: preço, total e status do navegador são ignorados.
const orderSchema = z.object({
  cart: cartSchema,
  coupon: text.optional(),
  freightId: z.enum(['economico', 'expresso', PICKUP.id]),
  costumer: z.object({
    name: text.min(3),
    email: z.email().max(200),
    phone: onlyDigits.refine((v) => !v || v.length >= 10, 'telefone inválido').default(''),
    cpf: onlyDigits.refine(cpfIsValid, 'CPF inválido'),
    address: z
      .object({
        cep: text, street: text, number: text, complement: text,
        neighborhood: text, city: text, state: text,
      })
      .partial()
      .default({}),
  }),
});

const loadItems = async (cart) => {
  const found = await Product.find({
    _id: { $in: cart.map((i) => i.id) },
    is_active: true,
  });
  return cart.map(({ id, quantity }) => {
    const p = found.find((product) => product.id === id);
    if (!p) throw new HttpError(409, 'Um produto do carrinho não está mais à venda');
    return {
      id,
      quantity,
      title: p.product_name,
      image: p.images[0] || '',
      price: p.price,
      discount_percentage: p.discount_percentage,
      formattedPrice: `R$ ${brl(toCents(p.price))}`,
      priceDifference: brl(unitCents(p)),
      cst: p.cst,
      ncmsh: p.ncmsh,
      dimensions: p.toObject().dimensions,
    };
  });
};

const returnStock = (items) =>
  Promise.all(
    items.map(({ id, quantity }) =>
      Product.updateOne({ _id: id }, { $inc: { stock: quantity } })
    )
  );

// Cada baixa é atômica: duas compras simultâneas não vendem a mesma unidade.
const holdStock = async (items) => {
  const held = [];
  for (const item of items) {
    const { modifiedCount } = await Product.updateOne(
      { _id: item.id, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } }
    );
    if (!modifiedCount) {
      await returnStock(held);
      throw new HttpError(409, `Estoque insuficiente: ${item.title}`);
    }
    held.push(item);
  }
};

const chooseFreight = async ({ freightId, costumer }, items) => {
  const delivery = (await Information.findOne())?.delivery;
  if (freightId === PICKUP.id) {
    if (!delivery?.hasWithdrawal)
      throw new HttpError(400, 'A loja não oferece retirada');
    return PICKUP;
  }
  if (delivery?.hasShipping === false)
    throw new HttpError(400, 'A loja não oferece entrega');
  const { address } = costumer;
  if (!address.street || !address.city || !address.number)
    throw new HttpError(400, 'Preencha o endereço de entrega com número');
  const option = quote(parse(cep, address.cep), items).find(
    ({ id }) => id === freightId
  );
  return { ...option, name: `${option.company.name} - ${option.name}` };
};

const forCustomer = async (order) => {
  const { stockHeld, ...data } = order.toObject();
  const waiting = order.paymentStatus === 'pending' && stockHeld;
  return {
    ...data,
    pixCode: waiting ? order.pixCode : '',
    pixQrCode: waiting ? await pixQrCode(order.pixCode) : '',
    canSimulatePayment: waiting && config.pix.simulated,
  };
};

const cpfBody = z.object({ cpf: onlyDigits });
const findByCpf = async (req) =>
  notFound(
    await Order.findOne({
      orderNumber: req.params.orderNumber,
      'costumer.cpf': parse(cpfBody, req.body).cpf,
    }),
    'CPF ou número do pedido inválido'
  );

export const orders = Router();

orders.get('/', admin, async (_req, res) => {
  const all = await Order.find().sort({ createdAt: -1 });
  all.length ? res.json(all) : res.status(204).end();
});

orders.post('/', limit(20), async (req, res) => {
  const data = parse(orderSchema, req.body);
  const items = await loadItems(data.cart);
  const coupon = data.coupon
    ? notFound(await Coupon.findOne({ label: data.coupon }), 'Cupom inválido')
    : null;
  const freight = await chooseFreight(data, items);
  const { products, discount, total } = totals(
    items,
    coupon?.discount_percentage || 0,
    toCents(freight.price)
  );
  if (products < MIN_PRODUCTS_CENTS)
    throw new HttpError(400, 'A compra mínima em produtos é de R$ 5,00');

  await holdStock(items);
  let order;
  try {
    const orderNumber = String(randomInt(10_000_000, 100_000_000));
    order = await Order.create({
      orderNumber,
      cart: items,
      coupon: coupon?.label,
      totalPrice: total / 100,
      formattedPrice: `Total: R$ ${brl(total)}`,
      totalDiscount: discount ? `Desconto total de R$ ${brl(discount)}` : '',
      costumer: { ...data.costumer, userGoGetIt: freight.id === PICKUP.id },
      freight,
      pixCode: pixCode(total, `PEDIDO${orderNumber}`),
    });
  } catch (err) {
    await returnStock(items);
    throw err;
  }
  orderReceived(order);
  res
    .status(201)
    .json({ orderNumber: order.orderNumber, totalPrice: order.totalPrice });
});

// POST para o CPF não ir parar na URL (histórico e logs).
orders.post('/verify/:orderNumber', limit(15), async (req, res) => {
  res.json(await forCustomer(await findByCpf(req)));
});

orders.post('/simulate-payment/:orderNumber', limit(30), async (req, res) => {
  if (!config.pix.simulated) throw new HttpError(404, 'Não encontrado');
  const { _id } = await findByCpf(req);
  const order = await Order.findOneAndUpdate(
    { _id, paymentStatus: 'pending', stockHeld: true },
    { paymentStatus: 'approved', orderStatus: 'processing' },
    { returnDocument: 'after' }
  );
  if (!order) throw new HttpError(409, 'Este pedido não está aguardando pagamento');
  orderUpdated(order);
  res.json(await forCustomer(order));
});

const statusSchema = z.object({
  paymentStatus: z.enum(Object.keys(PAYMENT)),
  deliveryStatus: z.enum(Object.keys(DELIVERY)),
  orderStatus: z.enum(Object.keys(ORDER)),
});

orders.put('/:id', admin, async (req, res) => {
  const status = parse(statusSchema, req.body);
  const before = notFound(await Order.findById(req.params.id));
  const canceled = status.orderStatus === 'canceled';
  if (!before.stockHeld && !canceled)
    throw new HttpError(409, 'Pedido cancelado não pode ser reaberto');

  if (canceled) {
    const released = await Order.findOneAndUpdate(
      { _id: before._id, stockHeld: true },
      { stockHeld: false }
    );
    if (released) await returnStock(released.cart);
  }
  const order = await Order.findByIdAndUpdate(before._id, status, {
    returnDocument: 'after',
  });
  orderUpdated(order);
  res.json(order);
});

export const freight = Router();

freight.post('/', limit(60), async (req, res) => {
  const body = parse(z.object({ cep, cart: cartSchema }), req.body);
  res.json(quote(body.cep, await loadItems(body.cart)));
});
