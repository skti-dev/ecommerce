import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { HttpError, limit, notFound, parse } from '../lib/http.js';
import {
  Category, Coupon, Information, Order, Product, Slide, Update,
} from '../models.js';
import { crud } from './crud.js';

const text = z.string().trim().max(200);
const label = text.min(1);
const slug = text.regex(/^[^/?#$]+$/);
const measure = z.coerce.number().min(0);

const productSchema = z.object({
  cst: text.default(''),
  ncmsh: text.default(''),
  product_name: label,
  product_query_name: slug,
  is_active: z.boolean().default(true),
  product_category: z.array(text).max(20).default([]),
  price: z.coerce.number().min(0).max(1_000_000),
  stock: z.coerce.number().int().min(0),
  images: z.array(text).max(10).default([]),
  discount_percentage: z.preprocess(
    (v) => v ?? 0, // o painel manda null quando o campo fica vazio
    z.coerce.number().min(0).max(100)
  ),
  measure_unit: text.default(''),
  dimensions: z.object({
    height: measure, width: measure, length: measure, weight: measure,
  }),
  description: z.string().max(5000).default(''),
});

const SORTS = {
  price_asc: { discountedPrice: 1 },
  price_desc: { discountedPrice: -1 },
  rating_desc: { rating: -1 },
  discount_desc: { discount_percentage: -1 },
};

const paginate = async (query, filter) => {
  const size = Math.min(Math.max(parseInt(query.limit) || 10, 1), 50);
  const order = Object.hasOwn(SORTS, query.order) ? query.order : 'price_asc';
  const match = { ...filter, is_active: true };
  const totalPages = Math.ceil((await Product.countDocuments(match)) / size);
  const page = Math.min(Math.max(parseInt(query.page) || 1, 1), totalPages || 1);
  const items = await Product.aggregate([
    { $match: match },
    {
      $addFields: {
        discountedPrice: {
          $multiply: ['$price', { $subtract: [100, '$discount_percentage'] }],
        },
      },
    },
    { $sort: { ...SORTS[order], _id: 1 } },
    { $skip: (page - 1) * size },
    { $limit: size },
  ]);
  return { items, page, limit: size, totalPages, order };
};

export const products = Router();

products.get('/paginate', async (req, res) => {
  const { items, ...info } = await paginate(req.query, {});
  res.json({ data: items, ...info });
});

// Busca ignora acentos: "cafe" acha "Café" e "café" acha "Cafe".
const ACCENTS = {
  a: 'aáàâãä', e: 'eéèêë', i: 'iíìîï', o: 'oóòôõö', u: 'uúùûü', c: 'cç', n: 'nñ',
};
const BASE = Object.fromEntries(
  Object.entries(ACCENTS).flatMap(([base, all]) => [...all].map((ch) => [ch, base]))
);
export const accentInsensitive = (search) =>
  new RegExp(
    [...search.toLowerCase()]
      .map((ch) =>
        BASE[ch] ? `[${ACCENTS[BASE[ch]]}]` : ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      )
      .join(''),
    'i'
  );

products.get('/query/search', async (req, res) => {
  const search = String(req.query.search ?? '').trim().slice(0, 80);
  const pattern = accentInsensitive(search);
  res.json({
    data: await Product.find({ product_name: pattern, is_active: true }).limit(20),
  });
});

products.get('/product/:name', async (req, res) => {
  const filter = { product_query_name: req.params.name, is_active: true };
  res.json(notFound(await Product.findOne(filter)));
});

const rateSchema = z.object({
  rating: z.number().int().min(1).max(5),
  orderNumber: z.string().max(20),
  cpf: z.string().max(20),
});
// Só quem comprou e recebeu avalia.
products.put('/rate/:id', limit(30), async (req, res) => {
  const { rating, orderNumber, cpf } = parse(rateSchema, req.body);
  const order = notFound(
    await Order.findOne({
      orderNumber,
      'costumer.cpf': cpf.replace(/\D/g, ''),
      deliveryStatus: 'delivered',
    }),
    'Só é possível avaliar pedidos entregues'
  );
  const item = order.cart.find(({ id }) => id === req.params.id);
  if (!item) throw new HttpError(400, 'Este produto não está no pedido');
  const product = notFound(await Product.findById(req.params.id));

  const previous = item.rating || 0;
  const count = product.qtdRatings + (previous ? 0 : 1);
  const sum = Math.max(product.rating, 0) * product.qtdRatings - previous + rating;
  product.set({ rating: sum / count, qtdRatings: count });
  item.rating = rating;
  order.markModified('cart');
  await order.save();
  await product.save();
  res.json({ message: 'Avaliação salva' });
});

// Público só para produtos ativos: é o que a lista de desejos usa.
products.get('/:id', async (req, res) => {
  res.json(
    notFound(await Product.findOne({ _id: req.params.id, is_active: true }))
  );
});

// A lista completa, com inativos, é só do painel.
products.use(crud(Product, productSchema, { privateRead: true }));

export const categories = Router();

categories.get('/category/:name', async (req, res) => {
  const category = notFound(
    await Category.findOne({ query_label: req.params.name })
  );
  const { items, ...info } = await paginate(req.query, {
    product_category: category.id,
  });
  res.json({ category, products: items, ...info });
});

categories.use(crud(Category, z.object({ label, query_label: slug })));

export const coupons = Router();

coupons.post('/validate', limit(20), async (req, res) => {
  const { label: code } = parse(z.object({ label }), req.body);
  const { discount_percentage } = notFound(
    await Coupon.findOne({ label: code }),
    'Cupom inválido'
  );
  res.json({ label: code, discount_percentage });
});

// Loja de teste (Pix simulado ou demonstração): lista os cupons para o
// checkout sugerir. Numa loja de verdade os códigos não ficam públicos.
coupons.get('/available', async (_req, res) => {
  if (!config.pix.simulated && !config.demo) return res.json([]);
  res.json(
    await Coupon.find({}, { _id: 0, label: 1, discount_percentage: 1 })
      .sort({ discount_percentage: 1 })
      .limit(20)
      .lean()
  );
});

coupons.use(
  crud(
    Coupon,
    z.object({ label, discount_percentage: z.coerce.number().min(1).max(100) }),
    { privateRead: true }
  )
);

export const slides = crud(
  Slide,
  z.object({
    label,
    image: text.nullish().transform((v) => v || ''),
    backgroundColor: z
      .string()
      .regex(/^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i)
      .catch('#FFF'),
  })
);

export const updates = crud(Update, z.object({ label }));

const optional = z.string().trim().max(500).nullish();
const strings = z.record(z.string(), z.string().max(300).nullish()).nullish();

export const information = crud(
  Information,
  z.object({
    pageTitle: optional,
    faviconImage: optional,
    brandName: optional,
    brandShortName: optional,
    brandImage: optional,
    brandImageDarkMode: optional,
    brandDocument: optional,
    brandSendWithdrawalFor: optional,
    pageLayout: z
      .object({
        content: z.object({
          layoutType: text.default('all'),
          categories: z.array(text).default([]),
        }),
      })
      .optional(),
    socialMedias: strings,
    address: strings,
    delivery: z
      .object({
        address: strings,
        hasWithdrawal: z.boolean().default(false),
        hasShipping: z.boolean().default(true),
      })
      .optional(),
  })
);
