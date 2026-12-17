import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { config } from '../config.js';
import { User } from '../models.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const readCookie = (req, name) =>
  req.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);

const currentAdmin = async (req) => {
  try {
    const { userId } = jwt.verify(readCookie(req, 'token'), config.jwtSecret, {
      algorithms: ['HS256'],
    });
    return await User.findById(userId);
  } catch {
    return null;
  }
};

export const admin = async (req, _res, next) => {
  req.user = await currentAdmin(req);
  if (!req.user) throw new HttpError(401, 'Não autorizado');
  next();
};

export const limit = (max, minutes = 15) =>
  rateLimit({
    windowMs: minutes * 60_000,
    limit: max,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Muitas tentativas. Tente de novo em alguns minutos.' },
  });

export const parse = (schema, data) => {
  const result = schema.safeParse(data ?? {});
  if (result.success) return result.data;
  const [issue] = result.error.issues;
  throw new HttpError(
    400,
    `Dados inválidos: ${issue.path.join('.') || 'corpo'} (${issue.message})`
  );
};

export const notFound = (doc, message = 'Não encontrado') => {
  if (!doc) throw new HttpError(404, message);
  return doc;
};

export const errorHandler = (err, _req, res, _next) => {
  let { status = 500, message } = err;
  if (err.name === 'CastError') [status, message] = [400, 'Identificador inválido'];
  if (err.code === 11000) [status, message] = [409, 'Já existe um registro igual'];
  if (status >= 500) {
    console.error(err);
    message = 'Erro interno do servidor';
  }
  res.status(status).json({ message });
};
