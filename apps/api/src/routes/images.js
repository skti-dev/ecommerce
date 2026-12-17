import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import multer from 'multer';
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
  res.json({ files: files.map(({ name, size }) => ({ name, size })) });
});

images.post('/upload', receive, async (req, res) => {
  const kind = req.file && sniffImage(req.file.buffer);
  if (!kind) throw new HttpError(400, 'Use uma imagem JPG, PNG, WebP ou GIF');
  const name = `${randomUUID()}.${kind.ext}`;
  await storage.put(name, req.file.buffer, kind.type);
  await Image.create({ name, size: req.file.size });
  res.json({ name, message: 'Imagem enviada com sucesso' });
});

images.delete('/delete/:name', async (req, res) => {
  const image = notFound(await Image.findOne({ name: req.params.name }));
  await storage.remove(image.name);
  await image.deleteOne();
  res.json({ message: 'Imagem removida com sucesso' });
});
