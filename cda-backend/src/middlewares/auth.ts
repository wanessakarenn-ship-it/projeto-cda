import { Request, Response, NextFunction } from 'express';
import { authMiddleware as authenticate } from './authMiddleware';

export const authMiddleware = (roles: string[] = []) =>
  (req: Request, res: Response, next: NextFunction) =>
    authenticate(req, res, () => {
      if (roles.length && (!req.user || !roles.includes(req.user.perfil))) {
        return res.status(403).json({ erro: 'ACESSO_NEGADO' });
      }
      return next();
    });
