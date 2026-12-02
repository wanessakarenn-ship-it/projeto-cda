import { Router } from 'express';
import { pool } from '../config/db';
import { roleMiddleware } from '../middlewares/roleMiddleware';
import { validateScores } from '../services/evaluationRules';

const router = Router();
const validId = (id: number) => Number.isSafeInteger(id) && id > 0;

router.get('/usuarios/liderados', roleMiddleware(['GESTOR', 'ADMIN']), async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT c.id,c.nome FROM colaborador c WHERE c.ativo AND ($2::boolean OR c.gestor_id IN (SELECT id FROM colaborador WHERE usuario_id=$1 AND ativo)) ORDER BY c.nome',
      [req.user!.id, req.user!.perfil === 'ADMIN']);
    return res.json(rows);
  } catch { return res.status(503).json({ erro: 'EQUIPE_INDISPONIVEL' }); }
});

router.get('/performance/ciclos-ativos', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT DISTINCT d.id,d.nome FROM ciclo_desempenho d JOIN ciclo_colaborador cc ON cc.ciclo_id=d.id JOIN colaborador c ON c.id=cc.colaborador_id WHERE CURRENT_DATE BETWEEN d.data_inicio AND d.data_fim AND ($2::boolean OR c.usuario_id=$1 OR c.gestor_id IN (SELECT id FROM colaborador WHERE usuario_id=$1 AND ativo)) ORDER BY d.id DESC',
      [req.user!.id, req.user!.perfil === 'ADMIN']);
    return res.json(rows);
  } catch { return res.status(503).json({ erro: 'CICLOS_INDISPONIVEIS' }); }
});

router.post('/avaliacoes/gestor/:id', roleMiddleware(['GESTOR', 'ADMIN']), (req,res) => submit(req,res,'GESTOR_COLAB'));
router.post('/avaliacoes/lideranca', roleMiddleware(['COLABORADOR','GESTOR']), (req,res) => submit(req,res,'COLAB_GESTOR'));
router.post('/avaliacoes/auto', roleMiddleware(['COLABORADOR','GESTOR']), (req,res) => submit(req,res,'AUTO'));

async function submit(req: import('express').Request, res: import('express').Response, tipo: 'GESTOR_COLAB'|'COLAB_GESTOR'|'AUTO') {
  const ciclo = Number(req.body?.cicloId);
  const notas = validateScores(tipo, req.body?.notas);
  const comentario = req.body?.comentario ?? '';
  if (!validId(ciclo) || !notas || typeof comentario !== 'string' || comentario.length > 4000) return res.status(400).json({ erro: 'DADOS_INVALIDOS' });
  const db = await pool.connect().catch(() => null);
  if (!db) return res.status(503).json({ erro: 'BANCO_INDISPONIVEL' });
  try {
    await db.query('BEGIN');
    const actor = (await db.query('SELECT id,gestor_id FROM colaborador WHERE usuario_id=$1 AND ativo FOR UPDATE',[req.user!.id])).rows[0];
    if (!actor) { await db.query('ROLLBACK'); return res.status(403).json({ erro: 'USUARIO_SEM_VINCULO' }); }
    const target = tipo === 'AUTO' ? actor.id : tipo === 'COLAB_GESTOR' ? actor.gestor_id : Number(req.params.id);
    if (!validId(target)) { await db.query('ROLLBACK'); return res.status(400).json({ erro: 'AVALIADO_INVALIDO' }); }
    const row = (await db.query(
      'SELECT cc.id,c.gestor_id FROM ciclo_colaborador cc JOIN colaborador c ON c.id=cc.colaborador_id JOIN ciclo_desempenho d ON d.id=cc.ciclo_id WHERE cc.ciclo_id=$1 AND c.id=$2 AND c.ativo AND CURRENT_DATE BETWEEN d.data_inicio AND d.data_fim FOR UPDATE OF cc,c',
      [ciclo,target])).rows[0];
    const participant = (await db.query('SELECT 1 FROM ciclo_colaborador WHERE ciclo_id=$1 AND colaborador_id=$2',[ciclo,actor.id])).rowCount;
    if (!row || !participant || (tipo==='GESTOR_COLAB' && row.gestor_id!==actor.id && req.user!.perfil!=='ADMIN') || (tipo==='GESTOR_COLAB' && target===actor.id)) {
      await db.query('ROLLBACK'); return res.status(403).json({ erro: 'AVALIACAO_NAO_AUTORIZADA' });
    }
    const criteria = await db.query('SELECT id,nome,peso FROM competencia WHERE nome=ANY($1::text[])',[notas.map(n=>n.nome)]);
    if (criteria.rows.length !== notas.length) { await db.query('ROLLBACK'); return res.status(409).json({ erro: 'CRITERIOS_NAO_CONFIGURADOS' }); }
    const weights = notas.map(n => Number(criteria.rows.find(c=>c.nome===n.nome).peso));
    if (weights.some(w=>!Number.isFinite(w)||w<=0)) { await db.query('ROLLBACK'); return res.status(409).json({ erro: 'PESOS_INVALIDOS' }); }
    const score = notas.reduce((sum,n,i)=>sum+n.nota*weights[i],0)/weights.reduce((a,b)=>a+b,0);
    const result = await db.query("INSERT INTO avaliacao(ciclo_colaborador_id,avaliador_id,tipo,status,pontuacao_merito,data_envio,comentario) VALUES($1,$2,$3,'FINALIZADO',$4,now(),$5) ON CONFLICT(ciclo_colaborador_id,avaliador_id,tipo) DO NOTHING RETURNING id",[row.id,actor.id,tipo,score,comentario]);
    if (!result.rowCount) { await db.query('ROLLBACK'); return res.status(409).json({ erro: 'AVALIACAO_JA_ENVIADA' }); }
    for (let i=0;i<notas.length;i++) {
      const criterion=criteria.rows.find(c=>c.nome===notas[i].nome);
      await db.query('INSERT INTO pontuacao(avaliacao_id,competencia_id,nota,peso_aplicado) VALUES($1,$2,$3,$4)',[result.rows[0].id,criterion.id,notas[i].nota,weights[i]]);
    }
    await db.query('COMMIT');
    return res.status(201).json({ id:result.rows[0].id, status:'FINALIZADO', pontuacao_merito:score });
  } catch { await db.query('ROLLBACK').catch(()=>{}); return res.status(503).json({ erro:'AVALIACAO_INDISPONIVEL' }); }
  finally { db.release(); }
}

router.get('/nine-box', roleMiddleware(['GESTOR','ADMIN']), async (req,res) => {
  const ciclo = req.query.ciclo_id === undefined ? null : Number(req.query.ciclo_id);
  if (ciclo !== null && !validId(ciclo)) return res.status(400).json({ erro:'CICLO_INVALIDO' });
  try {
    const { rows } = await pool.query(
      'SELECT n.*,c.nome AS "colaboradorNome",cc.ciclo_id FROM nine_box n JOIN ciclo_colaborador cc ON cc.id=n.ciclo_colaborador_id JOIN colaborador c ON c.id=cc.colaborador_id WHERE c.ativo AND ($2::boolean OR c.gestor_id IN (SELECT id FROM colaborador WHERE usuario_id=$1 AND ativo)) AND ($3::int IS NULL OR cc.ciclo_id=$3) ORDER BY cc.ciclo_id DESC,n.id',
      [req.user!.id,req.user!.perfil==='ADMIN',ciclo]);
    return res.json(rows);
  } catch { return res.status(503).json({ erro:'MATRIZ_INDISPONIVEL' }); }
});
export default router;
