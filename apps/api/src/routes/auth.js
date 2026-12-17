import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { config, isProd } from '../config.js';
import { HttpError, admin, limit, parse } from '../lib/http.js';
import { User } from '../models.js';

export const auth = Router();

const credentials = z.object({
  email: z.string().trim().toLowerCase().max(200),
  password: z.string().min(1).max(200),
});
const cookie = { httpOnly: true, secure: isProd, sameSite: 'lax' };
const HOURS_4 = 4 * 60 * 60 * 1000;
// Comparado quando o e-mail não existe, para o tempo de resposta não entregar isso.
const dummyHash = bcrypt.hashSync('sem-usuario', 10);

const publicUser = ({ _id, email }) => ({ _id, email });

auth.post('/auth', limit(10), async (req, res) => {
  const { email, password } = parse(credentials, req.body);
  const user = await User.findOne({ email }).select('+password');
  const ok = await bcrypt.compare(password, user?.password || dummyHash);
  if (!user || !ok) throw new HttpError(401, 'E-mail ou senha inválidos');

  const token = jwt.sign({ userId: user._id }, config.jwtSecret, {
    expiresIn: '4h',
  });
  res.cookie('token', token, { ...cookie, maxAge: HOURS_4 });
  res.json({ user: publicUser(user) });
});

auth.post('/logout', (_req, res) => {
  res.clearCookie('token', cookie);
  res.json({ message: 'Sessão encerrada' });
});

auth.get('/active-session', admin, (req, res) => {
  res.json({ user: publicUser(req.user) });
});
