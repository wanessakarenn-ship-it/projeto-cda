import React, { useState, useEffect } from 'react';
import { api } from '../../services/Api'; // Importação corrigida com chaves

export function AvaliacaoLideranca() {
  const [feedback, setFeedback] = useState({ 
    suporte: 0, 
    clareza: 0, 
    comentario: "" 
  });
  const [enviando, setEnviando] = useState(false);
  const [ciclos, setCiclos] = useState<Array<{id:number;nome:string}>>([]);
  const [ciclo, setCiclo] = useState('');
  useEffect(() => { api.get('/performance/ciclos-ativos').then(r=>setCiclos(r.data)).catch(()=>setCiclos([])); }, []);

  const enviarFeedback = async () => {
    // Validação básica
    if (!ciclo) return alert('Selecione um ciclo ativo');
    if (feedback.suporte === 0 || feedback.clareza === 0) {
      return alert("Por favor, preencha as notas antes de enviar.");
    }

    setEnviando(true);
    try {
      await api.post('/avaliacoes/lideranca', {
        notas: {
          suporte: feedback.suporte,
          clareza: feedback.clareza
        },
        comentario: feedback.comentario,
        cicloId: Number(ciclo)
      });

      alert("Feedback ao gestor enviado com sucesso!");
      // Limpa o formulário após o envio
      setFeedback({ suporte: 0, clareza: 0, comentario: "" });
    } catch (error) {
      console.error("Erro ao enviar feedback:", error);
      alert("Houve um erro ao enviar seu feedback. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 text-left">
      <div className="glass-card p-8 border border-slate-200/85 shadow-sm">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Avaliar minha Liderança</h1>
        <p className="text-sm text-slate-500 mt-2 mb-8">
          Sua avaliação é fundamental para o desenvolvimento dos nossos gestores e da cultura da empresa.
        </p>

        <div className="space-y-6"><label className="block text-sm font-semibold mb-4">Ciclo ativo<select className="block w-full border rounded-lg p-2 mt-1" value={ciclo} onChange={e=>setCiclo(e.target.value)}><option value="">Selecione um ciclo</option>{ciclos.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
          {/* Avaliação de Suporte */}
          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-3">
              O quanto seu gestor te dá suporte no dia a dia? (1 a 5)
            </label>
            <div className="flex gap-4">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setFeedback({ ...feedback, suporte: num })}
                  className={`w-10 h-10 rounded-full border text-xs font-black transition-all ${
                    feedback.suporte === num 
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20' 
                    : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-600 hover:bg-indigo-50/20'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Avaliação de Clareza */}
          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-3">
              As metas e expectativas são passadas com clareza? (1 a 5)
            </label>
            <div className="flex gap-4">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setFeedback({ ...feedback, clareza: num })}
                  className={`w-10 h-10 rounded-full border text-xs font-black transition-all ${
                    feedback.clareza === num 
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20' 
                    : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-600 hover:bg-indigo-50/20'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Comentário Aberto */}
          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-2">
              Comentários adicionais (Opcional)
            </label>
            <textarea 
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs font-medium text-slate-800 focus:border-indigo-600 focus:bg-white outline-none transition-all resize-none focus:ring-2 focus:ring-indigo-500/10" 
              rows={4}
              placeholder="O que seu gestor poderia fazer melhor?"
              value={feedback.comentario}
              onChange={e => setFeedback({...feedback, comentario: e.target.value})}
            />
          </div>

          <button 
            type="button"
            onClick={enviarFeedback} 
            disabled={enviando}
            className={`w-full py-3.5 rounded-xl font-black uppercase tracking-widest text-xs text-white transition-all shadow-md flex items-center justify-center gap-2 ${
              enviando ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/5 active:scale-95'
            }`}
          >
            {enviando ? 'Enviando...' : 'Enviar Feedback'}
          </button>
        </div>
      </div>
    </div>
  );
}