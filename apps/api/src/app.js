import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config, isProd } from './config.js';
import { demoInfo, isResetting } from './demo.js';
import { HttpError, errorHandler, limit } from './lib/http.js';
import { uploadsDir } from './lib/storage.js';
import { auth } from './routes/auth.js';
import {
  categories, coupons, information, products, slides, updates,
} from './routes/catalog.js';
import { images } from './routes/images.js';
import { freight, orders } from './routes/orders.js';

export const createApp = () => {
  const app = express();
  // Em produção há um proxy à frente: sem isto o limite por IP não funciona.
  if (isProd) app.set('trust proxy', 1);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: config.webUrl, credentials: true }));
  app.use(express.json({ limit: '200kb' }));

  if (config.r2)
    app.get('/uploads/:name', (req, res) =>
      res.redirect(`${config.r2.publicUrl}/${encodeURIComponent(req.params.name)}`)
    );
  else app.use('/uploads', express.static(uploadsDir, { index: false }));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.get('/api/demo', (_req, res) => res.json(demoInfo()));
  if (config.demo) {
    // Durante o reset diário o banco fica vazio por alguns segundos.
    app.use('/api', (_req, _res, next) => {
      if (isResetting())
        throw new HttpError(503, 'Restaurando a demonstração. Tente de novo em instantes.');
      next();
    });
    // Painel aberto a qualquer visitante: escrita limitada por IP.
    const writes = limit(300);
    app.use('/api', (req, res, next) =>
      ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? next() : writes(req, res, next)
    );
  }
  app.use('/api/login', auth);
  app.use('/api/products', products);
  app.use('/api/categories', categories);
  app.use('/api/coupons', coupons);
  app.use('/api/slides', slides);
  app.use('/api/updates', updates);
  app.use('/api/information', information);
  app.use('/api/images', images);
  app.use('/api/orders', orders);
  app.use('/api/freight', freight);
  app.use(() => {
    throw new HttpError(404, 'Rota não encontrada');
  });
  app.use(errorHandler);
  return app;
};
