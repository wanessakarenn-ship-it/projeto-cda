import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db';
import { UsuarioToken } from '../types/UsuarioToken';

export interface AuthRequest extends Request { user?: UsuarioToken; }

export async function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const match = /^Bearer ([^\s]+)$/i.exec(req.headers.authorization || '');
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) return res.status(503).json({ erro: 'AUTH_INDISPONIVEL' });
  if (!match) return res.status(401).json({ erro: 'TOKEN_NAO_FORNECIDO' });
  let id: number;
  try {
    const claims = jwt.verify(match[1], secret, { algorithms: ['HS256'], issuer: 'cda', audience: 'cda-api' });
    if (typeof claims === 'string' || typeof claims.exp !== 'number' || typeof claims.id !== 'number' || !Number.isSafeInteger(claims.id) || claims.id <= 0) throw new Error('invalid claims');
    id = claims.id;
  } catch {
    return res.status(401).json({ erro: 'TOKEN_INVALIDO' });
  }
  try {
    const { rows } = await pool.query(
      'SELECT u.id, u.email, u.firebase_uid, p.nome AS perfil FROM usuario u JOIN perfil p ON p.id = u.perfil_id WHERE u.id = $1',
      [id]
    );
    const user = rows[0];
    if (!user || !['ADMIN', 'GESTOR', 'COLABORADOR'].includes(user.perfil)) return res.status(401).json({ erro: 'USUARIO_INVALIDO' });
    req.user = { id: Number(user.id), email: user.email, firebase_uid: user.firebase_uid || '', perfil: user.perfil };
    return next();
  } catch {
    return res.status(503).json({ erro: 'AUTH_INDISPONIVEL' });
  }
}
