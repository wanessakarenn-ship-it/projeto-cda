import { Router } from 'express';
import { pool } from '../config/db';
import { roleMiddleware } from '../middlewares/roleMiddleware';

const router = Router();
const scope = "(($2 = 'ADMIN') OR c.usuario_id = $1 OR ($2 = 'GESTOR' AND EXISTS (SELECT 1 FROM colaborador g WHERE g.id=c.gestor_id AND g.usuario_id=$1 AND g.ativo)))";
const managementScope = "(($2 = 'ADMIN') OR ($2 = 'GESTOR' AND EXISTS (SELECT 1 FROM colaborador g WHERE g.id=c.gestor_id AND g.usuario_id=$1 AND g.ativo)))";
const validId = (v: number) => Number.isSafeInteger(v) && v > 0;
const statuses = ['LIBERADO','EM_ANDAMENTO','CONCLUIDO'];
const dateValid = (v: unknown): v is string => typeof v==='string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v;

router.get('/trilhas', async (req,res) => {
  try {
    const {rows}=await pool.query(`SELECT t.id,t.colaborador_id,c.nome AS colaborador,p.nome AS plano,p.descricao,t.data_inicio,t.data_fim,t.status FROM colaborador_trilha t JOIN colaborador c ON c.id=t.colaborador_id JOIN plano_carreira p ON p.id=t.plano_id WHERE c.ativo AND ${scope} ORDER BY t.data_inicio DESC,t.id`,[req.user!.id,req.user!.perfil]);
    return res.json(rows);
  } catch {return res.status(503).json({erro:'TRILHAS_INDISPONIVEIS'});}
});
router.get('/opcoes',roleMiddleware(['ADMIN','GESTOR']),async(req,res)=>{
  try {
    const [people,plans]=await Promise.all([
      pool.query(`SELECT c.id,c.nome FROM colaborador c WHERE c.ativo AND ${managementScope} ORDER BY c.nome`,[req.user!.id,req.user!.perfil]),
      pool.query('SELECT id,nome FROM plano_carreira WHERE publicado ORDER BY nome')
    ]);
    return res.json({pessoas:people.rows,planos:plans.rows});
  } catch {return res.status(503).json({erro:'OPCOES_INDISPONIVEIS'});}
});
router.post('/trilhas',roleMiddleware(['ADMIN','GESTOR']),async(req,res)=>{
  const person=Number(req.body?.colaboradorId),plan=Number(req.body?.planoId);
  const start=req.body?.inicio,end=req.body?.fim || null;
  if(!validId(person)||!validId(plan)||!dateValid(start)||(end!==null&&(!dateValid(end)||end<start)))return res.status(400).json({erro:'DADOS_INVALIDOS'});
  try {
    const result=await pool.query(`INSERT INTO colaborador_trilha(plano_id,colaborador_id,data_inicio,data_fim,status)
    SELECT p.id,c.id,$5::date,$6::date,'LIBERADO' FROM colaborador c CROSS JOIN plano_carreira p WHERE c.id=$3 AND p.id=$4 AND c.ativo AND p.publicado AND ${managementScope}
    ON CONFLICT(plano_id,colaborador_id) DO NOTHING RETURNING id`,[req.user!.id,req.user!.perfil,person,plan,start,end]);
    if(!result.rowCount)return res.status(409).json({erro:'VINCULO_INDISPONIVEL_OU_EXISTENTE'});
    return res.status(201).json(result.rows[0]);
  }catch{return res.status(503).json({erro:'VINCULO_INDISPONIVEL'});}
});
router.patch('/trilhas/:id/status',roleMiddleware(['ADMIN','GESTOR']),async(req,res)=>{
  const id=Number(req.params.id),status=req.body?.status;
  if(!validId(id)||!statuses.includes(status))return res.status(400).json({erro:'DADOS_INVALIDOS'});
  try {
    const result=await pool.query(`UPDATE colaborador_trilha t SET status=$4,updated_at=now() FROM colaborador c WHERE t.colaborador_id=c.id AND t.id=$3 AND c.ativo AND ${managementScope} AND (t.status=$4 OR (t.status='LIBERADO' AND $4='EM_ANDAMENTO') OR (t.status='EM_ANDAMENTO' AND $4='CONCLUIDO')) RETURNING t.id,t.status`,[req.user!.id,req.user!.perfil,id,status]);
    if(!result.rowCount)return res.status(409).json({erro:'TRANSICAO_OU_ACESSO_INVALIDO'});
    return res.json(result.rows[0]);
  }catch{return res.status(503).json({erro:'ATUALIZACAO_INDISPONIVEL'});}
});
export default router;
