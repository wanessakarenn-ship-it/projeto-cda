import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { authMiddleware } from './middlewares/authMiddleware';
import { roleMiddleware } from './middlewares/roleMiddleware';

// Importação das Rotas
import healthRoutes from './routes/health';
import adminRoutes from './routes/adminRoutes';
import performanceRoutes from './routes/performanceRoutes';
import careerRoutes from './routes/careerRoutes';
import authRoutes from './routes/authRoutes';
import usuarioRoutes from './routes/usuarioRoutes';
import cicloColaboradorRoutes from './routes/cicloColaboradorRoutes';
import cicloDesempenhoRoutes from './routes/cicloDesempenhoRoutes';
import colaboradorRoutes from './routes/colaboradorRoutes';
import competenciaRoutes from './routes/competenciaRoutes';
import metaRoutes from './routes/metaRoutes';
import planoCarreiraRoutes from './routes/planoCarreiraRoutes';
import cargoRoutes from './routes/cargoRoute';
import avaliacaoRoutes from './routes/avaliacaoRoute';
import pontuacaoRoutes from './routes/pontuacaoRoutes';
import nineBoxRoutes from './routes/nineBoxRoutes';
import gestorRoutes from './routes/gestorRoutes';

dotenv.config();

const app = express();

// ====================
// Middlewares globais
// ====================

// Configuração de CORS Dinâmica para suportar locais e deploys Vercel
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      
      const allowedOrigins = new Set((process.env.CORS_ALLOWED_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean));
      if (process.env.NODE_ENV !== 'production') {
        for (const local of ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:4173']) allowedOrigins.add(local);
      }
      if (allowedOrigins.has(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.disable('x-powered-by');
app.use(express.json({ limit: '256kb' }));

// ====================
// Definição das Rotas (Prefixadas com /api)
// ====================

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', authMiddleware);
app.use('/api/admin', roleMiddleware(['ADMIN']), adminRoutes);
app.use('/api', performanceRoutes);
app.use('/api/carreira', careerRoutes);
app.use('/api/usuarios', usuarioRoutes); // Centraliza login (/me) e gestão
app.use('/api/ciclos-colaborador', roleMiddleware(['ADMIN']), cicloColaboradorRoutes);
app.use('/api/ciclos-desempenho', roleMiddleware(['ADMIN']), cicloDesempenhoRoutes);
app.use('/api/colaboradores', roleMiddleware(['ADMIN']), colaboradorRoutes);
app.use('/api/competencias', roleMiddleware(['ADMIN']), competenciaRoutes);
app.use('/api/metas', roleMiddleware(['ADMIN']), metaRoutes);
app.use('/api/plano-carreiras', roleMiddleware(['ADMIN']), planoCarreiraRoutes);
app.use('/api/cargos', roleMiddleware(['ADMIN']), cargoRoutes);
app.use('/api/avaliacoes', roleMiddleware(['ADMIN']), avaliacaoRoutes);
app.use('/api/pontuacoes', roleMiddleware(['ADMIN']), pontuacaoRoutes);
app.use('/api/nine-box', roleMiddleware(['ADMIN']), nineBoxRoutes);
app.use('/api/gestores', roleMiddleware(['ADMIN']), gestorRoutes);

// ====================
// Tratamento de Erros e 404
// ====================

// Fallback para qualquer rota /api que não exista
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'ROTA_NAO_ENCONTRADA_NO_BACKEND' });
});

// Middleware global de tratamento de exceções (opcional, mas recomendado)
app.use((err: any, _req: Request, res: Response, _next: any) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({ error: 'ERRO_INTERNO_DO_SERVIDOR' });
});

export default app;