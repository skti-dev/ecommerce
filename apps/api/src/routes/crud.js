import { Router } from 'express';
import { admin, notFound, parse } from '../lib/http.js';

// Rotas padrão de cadastro: escrita só do admin, leitura pública ou não.
export const crud = (Model, schema, { privateRead = false } = {}) => {
  const router = Router();
  const read = privateRead ? [admin] : [];

  router.get('/', ...read, async (_req, res) => {
    const docs = await Model.find();
    docs.length ? res.json(docs) : res.status(204).end();
  });
  router.get('/:id', ...read, async (req, res) => {
    res.json(notFound(await Model.findById(req.params.id)));
  });
  router.post('/', admin, async (req, res) => {
    res.json(await Model.create(parse(schema, req.body)));
  });
  router.put('/:id', admin, async (req, res) => {
    const doc = await Model.findByIdAndUpdate(
      req.params.id,
      parse(schema, req.body),
      { returnDocument: 'after', runValidators: true }
    );
    res.json(notFound(doc));
  });
  router.delete('/:id', admin, async (req, res) => {
    notFound(await Model.findByIdAndDelete(req.params.id));
    res.json({ message: 'Removido com sucesso' });
  });
  return router;
};
