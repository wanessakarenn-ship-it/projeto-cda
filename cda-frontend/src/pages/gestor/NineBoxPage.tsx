import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { TrendingUp, Users, HelpCircle } from 'lucide-react';
import { api } from '../../services/Api';

interface NineBoxItem {
  id: number;
  nome: string;
  merito: number;
  potencial: number;
  quadrante: string;
}

export const NineBoxPage: React.FC = () => {
  const { user } = useAuth();
  const [colaboradores, setColaboradores] = useState<NineBoxItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'matrix' | 'list'>('matrix');

  useEffect(() => {
    async function loadData() {
      try {
        const response = await api.get('/nine-box');
        if (response.data && Array.isArray(response.data) && response.data.length > 0) {
          const mapped = response.data.map((item: any) => {
            const meritScore = item.score_final_merito ? parseFloat(item.score_final_merito) : 0;
            const meritoValue = meritScore <= 10 ? Math.round(meritScore * 10) : Math.round(meritScore);
            
            const potentialScore = item.score_competencias ? parseFloat(item.score_competencias) : 0;
            const potencialValue = potentialScore <= 10 ? Math.round(potentialScore * 10) : Math.round(potentialScore);

            const y = item.posicao_y_desempenho || 'Médio';
            const x = item.posicao_x_potencial || 'Médio';

            return {
              id: item.id,
              nome: item.colaboradorNome || item.colaborador_nome || 'Colaborador',
              merito: meritoValue,
              potencial: potencialValue,
              quadrante: `${y} / ${x}`
            };
          });
          setColaboradores(mapped);
        } else {
          // Default mock data if empty
          setColaboradores([
            { id: 1, nome: 'Ana García', merito: 85, potencial: 90, quadrante: 'Alto / Alto' },
            { id: 2, nome: 'Carlos Mendes', merito: 78, potencial: 65, quadrante: 'Médio / Médio' },
            { id: 3, nome: 'Marina Lopes', merito: 92, potencial: 88, quadrante: 'Alto / Alto' },
            { id: 4, nome: 'João Pedro', merito: 55, potencial: 45, quadrante: 'Baixo / Baixo' },
          ]);
        }
      } catch (err) {
        console.error('Erro ao buscar dados do Nine Box:', err);
        // Fallback mock data
        setColaboradores([
          { id: 1, nome: 'Ana García', merito: 85, potencial: 90, quadrante: 'Alto / Alto' },
          { id: 2, nome: 'Carlos Mendes', merito: 78, potencial: 65, quadrante: 'Médio / Médio' },
          { id: 3, nome: 'Marina Lopes', merito: 92, potencial: 88, quadrante: 'Alto / Alto' },
          { id: 4, nome: 'João Pedro', merito: 55, potencial: 45, quadrante: 'Baixo / Baixo' },
        ]);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const matrizLayout = [
    'Alto / Baixo', 'Alto / Médio', 'Alto / Alto',
    'Médio / Baixo', 'Médio / Médio', 'Médio / Alto',
    'Baixo / Baixo', 'Baixo / Médio', 'Baixo / Alto',
  ];

  const getQuadranteStyle = (quadrante: string) => {
    if (quadrante === 'Alto / Alto') {
      return 'bg-[#E8F8F0] border-emerald-200 text-emerald-800 hover:border-emerald-450 hover:shadow-sm';
    }
    if (quadrante === 'Baixo / Baixo') {
      return 'bg-[#FDF2F2] border-rose-200 text-rose-800 hover:border-rose-450 hover:shadow-sm';
    }
    if (quadrante.includes('Alto') || quadrante.includes('Médio / Médio')) {
      return 'bg-[#EEF2FF] border-indigo-200 text-indigo-800 hover:border-indigo-455 hover:shadow-sm';
    }
    return 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-350 hover:shadow-sm';
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin mb-4" />
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Carregando Matriz...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Cabeçalho */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={20} className="text-indigo-600" />
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Matriz Nine Box
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Análise estratégica de talentos: <span className="font-bold text-slate-800">{user?.nome}</span>
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Toggle de Visualização (Apenas Mobile) */}
          <div className="flex bg-white p-1 rounded-xl border border-slate-200 md:hidden">
            <button
              type="button"
              onClick={() => setViewMode('matrix')}
              className={`px-3 py-1.5 text-[10px] font-black uppercase rounded-lg transition-all ${
                viewMode === 'matrix'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-500 hover:text-slate-850'
              }`}
            >
              Matriz
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 text-[10px] font-black uppercase rounded-lg transition-all ${
                viewMode === 'list'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-500 hover:text-slate-850'
              }`}
            >
              Lista
            </button>
          </div>

          <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase text-slate-700">
            <Users size={14} className="text-indigo-600" />
            {colaboradores.length} Colaboradores Mapeados
          </div>
        </div>
      </header>

      {/* Grid Nine Box (3x3) - Visível no desktop ou se selecionado no mobile */}
      <div className={`w-full overflow-x-auto custom-scrollbar ${viewMode === 'list' ? 'hidden md:block' : 'block'}`}>
        <div className="min-w-[850px] flex gap-4 pt-4 pr-4 pb-4">
          {/* Eixo Y - Mérito (Performance) */}
          <div className="flex items-center justify-center text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600 [writing-mode:vertical-lr] rotate-180 select-none border-r border-slate-200/80 pr-3 whitespace-nowrap">
            Eixo Mérito (Performance)
          </div>

          <div className="flex-1 space-y-6">
            <div className="grid grid-cols-3 gap-4">
              {matrizLayout.map((quadrante) => {
                const pessoas = colaboradores.filter((c) => c.quadrante === quadrante);
                const style = getQuadranteStyle(quadrante);

                return (
                  <div
                    key={quadrante}
                    className={`rounded-[2rem] border-2 p-6 min-h-[220px] transition-all flex flex-col ${style}`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-[10px] font-black uppercase tracking-widest opacity-80">
                        {quadrante}
                      </h3>
                      <div className="w-5 h-5 rounded-full bg-slate-200/60 border border-slate-300/40 flex items-center justify-center text-[10px] font-bold text-slate-700">
                        {pessoas.length}
                      </div>
                    </div>

                    {pessoas.length === 0 ? (
                      <div className="flex-1 flex items-center justify-center">
                        <span className="text-[10px] uppercase font-bold opacity-30 tracking-tighter italic">Vazio</span>
                      </div>
                    ) : (
                      <ul className="space-y-2">
                        {pessoas.map((pessoa) => (
                          <li
                            key={pessoa.id}
                            className="flex flex-col bg-white border border-slate-150 rounded-xl px-4 py-3 shadow-sm hover:translate-x-1 hover:border-indigo-500/40 hover:shadow-md transition-all cursor-default"
                          >
                            <span className="text-xs font-black text-slate-800 leading-none">
                              {pessoa.nome}
                            </span>
                            <div className="flex items-center gap-2 mt-2">
                              <div className="h-1 flex-1 bg-slate-100 rounded-full overflow-hidden">
                                 <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500" style={{ width: `${pessoa.merito}%` }} />
                              </div>
                              <span className="text-[9px] font-bold text-indigo-600">{pessoa.merito}%</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Eixo X - Potencial */}
            <div className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600 select-none pt-2">
              Eixo Potencial
            </div>
          </div>
        </div>
      </div>

      {/* Lista Móvel Stacked - Visível apenas se selecionada no mobile */}
      {viewMode === 'list' && (
        <div className="space-y-4 md:hidden animate-in fade-in duration-300">
          {matrizLayout.map((quadrante) => {
            const pessoas = colaboradores.filter((c) => c.quadrante === quadrante);
            if (pessoas.length === 0) return null;
            const style = getQuadranteStyle(quadrante);
            
            return (
              <div 
                key={quadrante} 
                className={`rounded-[2rem] border-2 p-5 flex flex-col ${style}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-black uppercase tracking-wider">{quadrante}</h3>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/20 text-slate-700">
                    {pessoas.length} {pessoas.length === 1 ? 'colaborador' : 'colaboradores'}
                  </span>
                </div>
                <ul className="space-y-2">
                  {pessoas.map((pessoa) => (
                    <li
                      key={pessoa.id}
                      className="flex flex-col bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm"
                    >
                      <span className="text-sm font-bold text-slate-800">{pessoa.nome}</span>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[10px] text-slate-500 font-bold uppercase">Mérito:</span>
                        <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500" style={{ width: `${pessoa.merito}%` }} />
                        </div>
                        <span className="text-[10px] font-bold text-indigo-600">{pessoa.merito}%</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {/* Legenda e Info */}
      <footer className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-lg">
            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
            <span className="text-[10px] font-black text-emerald-700 uppercase tracking-wide">Talentos Chave</span>
          </div>
          <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-lg">
            <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
            <span className="text-[10px] font-black text-indigo-700 uppercase tracking-wide">Desenvolvimento</span>
          </div>
          <div className="flex items-center gap-2 bg-rose-50 border border-rose-100 px-3 py-1.5 rounded-lg">
            <div className="w-2 h-2 bg-rose-500 rounded-full"></div>
            <span className="text-[10px] font-black text-rose-700 uppercase tracking-wide">Atenção Crítica</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 border-l-4 border-l-indigo-600 rounded-[2rem] p-6 shadow-sm flex items-center gap-4 text-slate-750">
          <HelpCircle className="text-indigo-600 shrink-0" size={24} />
          <p className="text-[11px] leading-relaxed text-slate-600">
            A matriz ajuda a identificar quem está pronto para promoção e quem precisa de PDI (Plano de Desenvolvimento Individual).
          </p>
        </div>
      </footer>
    </div>
  );
};

export default NineBoxPage;