import { randomBytes } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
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
// nome, slug, categoria, preço, desconto, estoque, peso (g)
const PRODUCTS = [
  ['Caneca de cerâmica', 'caneca-de-ceramica', 0, 39.9, 0, 25, 350],
  ['Luminária de mesa', 'luminaria-de-mesa', 0, 129.9, 10, 12, 1200],
  ['Vaso com planta', 'vaso-com-planta', 0, 59.9, 0, 8, 900],
  ['Notebook 14 polegadas', 'notebook-14-polegadas', 1, 3299.9, 5, 5, 1500],
  ['Fone sem fio', 'fone-sem-fio', 1, 249.9, 15, 18, 220],
  ['Teclado mecânico', 'teclado-mecanico', 1, 349.9, 0, 10, 900],
  ['Caderno pontilhado', 'caderno-pontilhado', 2, 34.9, 0, 40, 300],
  ['Kit de canetas', 'kit-de-canetas', 2, 24.9, 20, 30, 120],
];

// Imagens do repositório, com origem e licença em seed-images/CREDITOS.md
const seedImagesDir = new URL('../seed-images/', import.meta.url);
const photo = async (name, ext = 'jpg') => {
  const file = `${name}.${ext}`;
  const image = await readFile(new URL(file, seedImagesDir));
  await storage.put(file, image, ext === 'png' ? 'image/png' : 'image/jpeg');
  await Image.create({ name: file, size: image.length, protected: true });
  return file;
};

// Bancos semeados antes do campo `protected` existir: marca as originais pelo nome.
const protectSeedImages = async () => {
  const names = (await readdir(seedImagesDir)).filter((f) => /\.(jpe?g|png)$/i.test(f));
  await Image.updateMany(
    { name: { $in: names }, protected: { $ne: true } },
    { protected: true }
  );
};

const SEEDED = [Category, Coupon, Image, Information, Product, Slide, Update, User];

// O admin é a marca de "banco já semeado": se algo falhar no meio (ex.: R2 recusando
// o envio), apaga o que esta execução criou para a próxima subida tentar de novo.
export const seedIfEmpty = async () => {
  if (await User.exists({})) {
    await protectSeedImages();
    return false;
  }
  const startedAt = new Date();
  try {
    await seed();
  } catch (err) {
    await Promise.all(
      SEEDED.map((model) => model.deleteMany({ createdAt: { $gte: startedAt } }))
    );
    throw err;
  }
  return true;
};

const seed = async () => {
  const categories = await Category.create(
    CATEGORIES.map(([label, query_label]) => ({ label, query_label }))
  );
  for (const [title, slug, category, price, discount, stock, weight] of PRODUCTS)
    await Product.create({
      product_name: title,
      product_query_name: slug,
      product_category: [categories[category].id],
      price,
      discount_percentage: discount,
      stock,
      images: [await photo(slug)],
      measure_unit: 'unid',
      cst: '01',
      dimensions: { height: 12, width: 18, length: 24, weight },
      description: `${title}: produto fictício da loja de teste.`,
    });
  await Coupon.create({ label: 'TESTE10', discount_percentage: 10 });
  await Update.create({ label: 'Retirada grátis na loja · frete calculado pelo CEP' });
  await Slide.create({
    label: 'Folha & Fio: papelaria, casa e eletrônicos',
    image: await photo('banner'),
    backgroundColor: '#e6f2e9',
  });
  const address = {
    street: 'Rua de Exemplo', number: '100', complement: 'Loja fictícia',
    neighborhood: 'Centro', city: 'São Paulo', state: 'SP', zipCode: '01001-000',
  };
  await Information.create({
    pageTitle: 'Folha & Fio',
    brandName: 'Folha & Fio',
    brandShortName: 'Folha & Fio',
    brandImage: await photo('logo', 'png'),
    brandImageDarkMode: await photo('logo-escuro', 'png'),
    faviconImage: await photo('favicon', 'png'),
    pageLayout: {
      content: { layoutType: 'all', categories: categories.map((c) => c.id) },
    },
    address,
    socialMedias: {
      linkedin: 'https://www.linkedin.com/in/augusto-seabra-desenvolvedor/',
      whatsapp: 'https://wa.me/5511951507441',
    },
    delivery: { address, hasWithdrawal: true, hasShipping: true },
  });

  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  const given = process.env.ADMIN_PASSWORD;
  const password = given || randomBytes(9).toString('base64url');
  await User.create({ email, password: await bcrypt.hash(password, 10) });
  console.log(
    `Admin criado: ${email} / senha: ${given ? '(a do .env)' : password}`
  );
};
