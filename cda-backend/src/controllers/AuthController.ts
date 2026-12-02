import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db';

export class AuthController {
  static async login(req: Request, res: Response) {
    const { email, senha } = req.body || {};
    if (typeof email !== 'string' || typeof senha !== 'string' || !email.trim() || !senha || email.length > 254 || Buffer.byteLength(senha) > 72) {
      return res.status(400).json({ message: 'DADOS_INVALIDOS' });
    }
    const secret = process.env.JWT_SECRET;
    if (!secret || Buffer.byteLength(secret) < 32) return res.status(503).json({ erro: 'AUTH_INDISPONIVEL' });
    try {
      const { rows } = await pool.query(
        'SELECT u.id, u.nome, u.email, u.senha, p.nome AS perfil FROM usuario u JOIN perfil p ON p.id = u.perfil_id WHERE u.email = $1',
        [email.trim()]
      );
      const user = rows[0];
      if (!user || !['ADMIN', 'GESTOR', 'COLABORADOR'].includes(user.perfil) || !(await bcrypt.compare(senha, user.senha))) {
        return res.status(401).json({ message: 'CREDENCIAIS_INVALIDAS' });
      }
      const usuario = { id: Number(user.id), nome: user.nome, email: user.email, perfil: user.perfil };
      const token = jwt.sign(usuario, secret, { algorithm: 'HS256', issuer: 'cda', audience: 'cda-api', expiresIn: '8h' });
      return res.json({ token, usuario });
    } catch {
      return res.status(500).json({ erro: 'ERRO_INTERNO_DO_SERVIDOR' });
    }
  }
}
