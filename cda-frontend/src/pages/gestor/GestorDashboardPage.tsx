import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { SummaryCard } from '../../components/SummaryCard';
import { api } from '../../services/Api';
import { Users, BarChart3, Target, Grid3X3 } from 'lucide-react';

type Person = {id:number;nome:string};
type Matrix = {id:number;ciclo_id:number;colaboradorNome:string;score_final_merito:string|number;score_competencias:string|number;posicao_y_desempenho:string;posicao_x_potencial:string};

export const GestorDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [people,setPeople] = useState<Person[]>([]);
  const [matrix,setMatrix] = useState<Matrix[]>([]);
  const [cycle,setCycle] = useState('');
  const [state,setState] = useState<'loading'|'ready'|'error'>('loading');
  const [retry,setRetry] = useState(0);
  useEffect(() => {
    let active=true;
    setState('loading');
    Promise.all([api.get<Person[]>('/usuarios/liderados'),api.get<Matrix[]>('/nine-box')])
      .then(([p,m])=>{if(active){setPeople(p.data);setMatrix(m.data);setCycle(String(Math.max(0,...m.data.map(x=>x.ciclo_id))||''));setState('ready');}})
      .catch(()=>{if(active){setPeople([]);setMatrix([]);setState('error');}});
    return ()=>{active=false;};
  },[retry]);
  const cycles=Array.from(new Set(matrix.map(x=>x.ciclo_id))).sort((a,b)=>b-a);
  const selected=matrix.filter(x=>String(x.ciclo_id)===cycle);
  const mean=(key:'score_final_merito'|'score_competencias')=>{
    const values=selected.map(x=>Number(x[key])).filter(x=>Number.isFinite(x)&&x>=0&&x<=10);
    return values.length ? (values.reduce((a,b)=>a+b,0)/values.length*10).toFixed(1)+'%' : '—';
  };
  return <div className="max-w-7xl mx-auto space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs uppercase tracking-widest text-indigo-700 font-semibold">Gestão de pessoas</p><h1 className="text-3xl font-bold text-slate-900">Visão geral da equipe</h1><p className="text-sm text-slate-600 mt-1">{user?.nome} · Dados registrados no CDA</p></div>
      <label className="text-sm">Ciclo com resultados<select className="block border border-slate-300 rounded-lg p-2 mt-1 bg-white" value={cycle} onChange={e=>setCycle(e.target.value)}><option value="">Sem ciclo selecionado</option>{cycles.map(id=><option key={id} value={id}>Ciclo #{id}</option>)}</select></label>
    </header>
    {state==='loading'?<p role="status">Consultando indicadores...</p>:state==='error'?<div role="alert" className="p-4 rounded-lg bg-amber-50">Indicadores indisponíveis. <button className="underline" onClick={()=>setRetry(x=>x+1)}>Tentar novamente</button></div>:<>
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard label="Pessoas no escopo" value={people.length} icon={<Users size={20}/>}/>
        <SummaryCard label="Mérito médio" value={mean('score_final_merito')} icon={<BarChart3 size={20}/>}/>
        <SummaryCard label="Competências médias" value={mean('score_competencias')} icon={<Target size={20}/>}/>
        <SummaryCard label="Posicionamentos no ciclo" value={selected.length} icon={<Grid3X3 size={20}/>}/>
      </section>
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex justify-between items-center gap-3 mb-4"><h2 className="font-semibold">Resultados registrados</h2><Link to="/gestao/nine-box" className="text-sm text-indigo-700 underline">Abrir matriz</Link></div>
        {selected.length===0?<p className="text-sm text-slate-500">Nenhum resultado registrado para o ciclo selecionado.</p>:<div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-slate-500"><tr><th className="p-2">Pessoa</th><th className="p-2">Mérito (0–10)</th><th className="p-2">Desempenho</th><th className="p-2">Potencial</th></tr></thead><tbody>{selected.map(x=><tr key={x.id} className="border-t border-slate-100"><td className="p-2">{x.colaboradorNome}</td><td className="p-2">{x.score_final_merito}</td><td className="p-2">{x.posicao_y_desempenho}</td><td className="p-2">{x.posicao_x_potencial}</td></tr>)}</tbody></table></div>}
      </section>
    </>}
  </div>;
};
export default GestorDashboardPage;
