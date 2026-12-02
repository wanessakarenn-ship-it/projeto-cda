import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

// Mounted behind authentication and ADMIN authorization in app.ts.
router.get('/stats', async (_req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const { rows } = await pool.query(`
      SELECT
        (SELECT count(*)::int FROM public.ciclo_desempenho) AS ciclos,
        (SELECT count(*)::int FROM public.competencia) AS competencias,
        (SELECT count(*)::int FROM public.colaborador WHERE ativo) AS colaboradores,
        (SELECT count(*)::int FROM public.colaborador c JOIN public.usuario u ON u.id = c.usuario_id WHERE c.ativo) AS vinculados
    `);
    const { ciclos, competencias, colaboradores, vinculados } = rows[0];
    return res.json({
      totalCiclos: ciclos,
      totalCompetencias: competencias,
      totalColaboradores: colaboradores,
      integridadeDados: colaboradores === 0 ? 'N/A' : Math.round(vinculados / colaboradores * 100) + '%'
    });
  } catch {
    return res.status(503).json({ erro: 'ESTATISTICAS_INDISPONIVEIS' });
  }
});

export default router;
