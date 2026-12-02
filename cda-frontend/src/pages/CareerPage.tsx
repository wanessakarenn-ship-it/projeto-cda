import { useEffect, useState } from 'react';
import { api } from '../services/Api';
import { useAuth } from '../contexts/AuthContext';
type Trail={id:number;colaborador:string;plano:string;descricao:string|null;data_inicio:string;data_fim:string|null;status:string};
type Option={id:number;nome:string};
const names:Record<string,string>={LIBERADO:'Liberado',EM_ANDAMENTO:'Em andamento',CONCLUIDO:'Concluído'};
export function CareerPage(){
  const {user}=useAuth();
  const manager=user?.perfil==='ADMIN'||user?.perfil==='GESTOR';
  const [trails,setTrails]=useState<Trail[]>([]);
  const [options,setOptions]=useState<{pessoas:Option[];planos:Option[]}>({pessoas:[],planos:[]});
  const [form,setForm]=useState({colaboradorId:'',planoId:'',inicio:'',fim:''});
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [filter,setFilter]=useState('');
  const [reload,setReload]=useState(0);
  useEffect(()=>{
    let active=true;setLoading(true);setError('');
    Promise.all([api.get<Trail[]>('/carreira/trilhas'),manager?api.get<typeof options>('/carreira/opcoes'):Promise.resolve(null)])
      .then(([t,o])=>{if(active){setTrails(t.data);if(o)setOptions(o.data);}})
      .catch(()=>{if(active)setError('Não foi possível consultar as trilhas.');})
      .finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;};
  },[manager,reload]);
  const update=async(action:()=>Promise<unknown>)=>{
    setBusy(true);setError('');
    try{await action();setReload(x=>x+1);}catch{setError('Operação não concluída. Verifique os dados, permissões e vínculos existentes.');}finally{setBusy(false);}
  };
  const filtered=trails.filter(t=>!filter||t.status===filter);
  return <div className="max-w-7xl mx-auto space-y-6">
    <header><p className="text-xs font-semibold uppercase tracking-widest text-indigo-700">Desenvolvimento profissional</p><h1 className="text-3xl font-bold text-slate-900">Carreira e PDI</h1><p className="text-sm text-slate-600 mt-2">Acompanhe trilhas de carreira registradas. Ações individuais de PDI ainda serão integradas.</p></header>
    {error&&<div role="alert" className="bg-amber-50 p-4 rounded-lg">{error} <button className="underline" onClick={()=>setReload(x=>x+1)}>Atualizar</button></div>}
    {loading?<p role="status">Carregando trilhas...</p>:<>
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">{['TOTAL','LIBERADO','EM_ANDAMENTO','CONCLUIDO'].map(s=><div key={s} className="bg-white border rounded-xl p-4"><p className="text-xs text-slate-600">{names[s]||'Total de trilhas'}</p><p className="text-2xl font-bold">{s==='TOTAL'?trails.length:trails.filter(t=>t.status===s).length}</p></div>)}</section>
      {manager&&<form className="bg-white border rounded-xl p-5 space-y-3" onSubmit={ev=>{ev.preventDefault();void update(()=>api.post('/carreira/trilhas',{...form,colaboradorId:Number(form.colaboradorId),planoId:Number(form.planoId)}));}}>
        <h2 className="font-semibold">Vincular trilha de carreira</h2>
        <div className="grid md:grid-cols-2 gap-3">
          <label className="text-sm">Colaborador<select required className="block w-full border rounded-lg p-2" value={form.colaboradorId} onChange={ev=>setForm({...form,colaboradorId:ev.target.value})}><option value="">Selecione</option>{options.pessoas.map(o=><option key={o.id} value={o.id}>{o.nome}</option>)}</select></label>
          <label className="text-sm">Plano publicado<select required className="block w-full border rounded-lg p-2" value={form.planoId} onChange={ev=>setForm({...form,planoId:ev.target.value})}><option value="">Selecione</option>{options.planos.map(o=><option key={o.id} value={o.id}>{o.nome}</option>)}</select></label>
          <label className="text-sm">Início<input type="date" required className="block w-full border rounded-lg p-2" value={form.inicio} onChange={ev=>setForm({...form,inicio:ev.target.value})}/></label>
          <label className="text-sm">Prazo<input type="date" min={form.inicio} className="block w-full border rounded-lg p-2" value={form.fim} onChange={ev=>setForm({...form,fim:ev.target.value})}/></label>
        </div><button disabled={busy} className="bg-indigo-700 text-white rounded-lg px-4 py-2 disabled:opacity-50">Vincular plano</button>
      </form>}
      <section className="space-y-3"><label className="text-sm">Filtrar status<select className="ml-2 border rounded-lg p-2" value={filter} onChange={ev=>setFilter(ev.target.value)}><option value="">Todos</option>{Object.entries(names).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
        {filtered.length===0?<p className="text-sm text-slate-500">Nenhuma trilha encontrada.</p>:filtered.map(t=><article key={t.id} className="bg-white border rounded-xl p-5 space-y-2"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold">{t.plano}</h3><span className="text-xs bg-slate-100 rounded-full px-3 py-1">{names[t.status]||t.status}</span></div><p className="text-sm">{t.colaborador}</p><p className="text-sm text-slate-500">{t.descricao}</p><p className="text-xs text-slate-600">{t.data_inicio.slice(0,10)} até {t.data_fim?.slice(0,10)||'sem prazo'}</p>{manager&&['LIBERADO','EM_ANDAMENTO'].includes(t.status)&&<button disabled={busy} className="text-sm text-indigo-700 underline" onClick={()=>void update(()=>api.patch('/carreira/trilhas/'+t.id+'/status',{status:t.status==='LIBERADO'?'EM_ANDAMENTO':'CONCLUIDO'}))}>{t.status==='LIBERADO'?'Iniciar trilha':'Concluir trilha'}</button>}</article>)}
      </section>
    </>}
  </div>;
}
