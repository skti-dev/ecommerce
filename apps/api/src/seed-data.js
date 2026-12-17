import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import {
  Category, Coupon, Image, Information, Product, Slide, Update, User,
} from './models.js';
import { storage } from './lib/storage.js';

const CATEGORIES = [
  ['Casa', 'casa'],
  ['Eletrônicos', 'eletronicos'],
  ['Papelaria', 'papelaria'],
];
// nome, slug, categoria, preço, desconto, estoque, peso (g), emoji, cor
const PRODUCTS = [
  ['Caneca de cerâmica', 'caneca-de-ceramica', 0, 39.9, 0, 25, 350, '☕', '#f3d9b1'],
  ['Luminária de mesa', 'luminaria-de-mesa', 0, 129.9, 10, 12, 1200, '💡', '#ffe9a8'],
  ['Vaso com planta', 'vaso-com-planta', 0, 59.9, 0, 8, 900, '🪴', '#cfe8cf'],
  ['Notebook 14 polegadas', 'notebook-14-polegadas', 1, 3299.9, 5, 5, 1500, '💻', '#cfe0f5'],
  ['Fone sem fio', 'fone-sem-fio', 1, 249.9, 15, 18, 220, '🎧', '#e0d4f7'],
  ['Teclado mecânico', 'teclado-mecanico', 1, 349.9, 0, 10, 900, '⌨️', '#d8dde6'],
  ['Caderno pontilhado', 'caderno-pontilhado', 2, 34.9, 0, 40, 300, '📓', '#f7cfd8'],
  ['Kit de canetas', 'kit-de-canetas', 2, 24.9, 20, 30, 120, '🖊️', '#cdeef0'],
];

const art = async (name, emoji, color, width, height) => {
  const file = `${name}.svg`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><rect width="100%" height="100%" fill="${color}"/><text x="50%" y="50%" font-size="${height * 0.45}" text-anchor="middle" dominant-baseline="central">${emoji}</text></svg>`;
  await storage.put(file, Buffer.from(svg), 'image/svg+xml');
  await Image.create({ name: file, size: Buffer.byteLength(svg) });
  return file;
};

export const seedIfEmpty = async () => {
  if (await User.exists({})) return false;

  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  const given = process.env.ADMIN_PASSWORD;
  const password = given || randomBytes(9).toString('base64url');
  await User.create({ email, password: await bcrypt.hash(password, 10) });
  console.log(
    `Admin criado: ${email} / senha: ${given ? '(a do .env)' : password}`
  );

  const categories = await Category.create(
    CATEGORIES.map(([label, query_label]) => ({ label, query_label }))
  );
  for (const [title, slug, category, price, discount, stock, weight, emoji, color] of PRODUCTS)
    await Product.create({
      product_name: title,
      product_query_name: slug,
      product_category: [categories[category].id],
      price,
      discount_percentage: discount,
      stock,
      images: [await art(slug, emoji, color, 600, 600)],
      measure_unit: 'unid',
      cst: '01',
      dimensions: { height: 12, width: 18, length: 24, weight },
      description: `${title}: produto fictício da loja de teste.`,
    });
  await Coupon.create({ label: 'TESTE10', discount_percentage: 10 });
  await Update.create({ label: 'Loja de teste: nenhuma cobrança é real' });
  await Slide.create({
    label: 'Bem-vindo à loja de teste',
    image: await art('banner', '🛍️', '#dbe7ff', 1200, 350),
    backgroundColor: '#dbe7ff',
  });
  const address = {
    street: 'Rua de Exemplo', number: '100', complement: 'Loja fictícia',
    neighborhood: 'Centro', city: 'São Paulo', state: 'SP', zipCode: '01001-000',
  };
  await Information.create({
    pageTitle: 'Loja Teste',
    brandName: 'Loja Teste',
    brandShortName: 'Loja',
    pageLayout: {
      content: { layoutType: 'all', categories: categories.map((c) => c.id) },
    },
    address,
    delivery: { address, hasWithdrawal: true, hasShipping: true },
  });
  return true;
};
