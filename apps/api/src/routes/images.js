import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import multer from 'multer';
import { config } from '../config.js';
import { dailyLimit } from '../lib/daily.js';
import { HttpError, admin, notFound } from '../lib/http.js';
import { sniffImage, storage } from '../lib/storage.js';
import { Image } from '../models.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
}).single('file');

const receive = (req, res, next) =>
  upload(req, res, (err) =>
    next(err && new HttpError(400, 'Envie uma única imagem de até 2 MB'))
  );

export const images = Router();
images.use(admin);

images.get('/', async (_req, res) => {
  const files = await Image.find().sort({ createdAt: -1 });
  res.json({
    files: files.map(({ name, size, protected: original }) => ({
      name, size, protected: Boolean(original),
    })),
  });
});

// Na demonstração o bucket é de todos até o reset: número de imagens guardadas
// limitado (as originais da loja não contam) e número de envios por dia também,
// para enviar e apagar em sequência não gerar custo.
const demoUploads =
  config.demo && dailyLimit(config.demo.maxUploadsPerDay, config.demo.timeZone);
const demoQuota = async (_req, _res, next) => {
  if (!config.demo) return next();
  const back = `Tudo volta ao original às ${config.demo.time}.`;
  const uploaded = await Image.countDocuments({ protected: { $ne: true } });
  if (uploaded >= config.demo.maxImages)
    throw new HttpError(
      429,
      `Na demonstração cabem até ${config.demo.maxImages} imagens. ${back}`
    );
  if (!demoUploads.take())
    throw new HttpError(
      429,
      `A demonstração atingiu o limite de envios de imagens de hoje. ${back}`
    );
  next();
};

images.post('/upload', demoQuota, receive, async (req, res) => {
  const kind = req.file && sniffImage(req.file.buffer);
  if (!kind) throw new HttpError(400, 'Use uma imagem JPG, PNG, WebP ou GIF');
  const name = `${randomUUID()}.${kind.ext}`;
  await storage.put(name, req.file.buffer, kind.type);
  await Image.create({ name, size: req.file.size });
  res.json({ name, message: 'Imagem enviada com sucesso' });
});

images.delete('/delete/:name', async (req, res) => {
  const image = notFound(await Image.findOne({ name: req.params.name }));
  if (image.protected)
    throw new HttpError(
      403,
      'Esta é uma imagem original da loja e não pode ser excluída. ' +
        'Só as imagens enviadas pelo painel podem ser removidas.'
    );
  await storage.remove(image.name);
  await image.deleteOne();
  res.json({ message: 'Imagem removida com sucesso' });
});
