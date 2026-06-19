import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ShieldAlert, ArrowLeft, Home, Lock } from 'lucide-react';

export const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  /**
   * Redirecionamento baseado no estado de login
   */
  const handlePrimaryAction = () => {
    if (!isAuthenticated) {
      navigate('/login');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[75vh] text-center max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 text-left">
      
      {/* Ícone 403 com Camadas Visuais */}
      <div className="relative mb-8 flex justify-center">
        <div className="absolute inset-0 bg-amber-500/5 blur-3xl rounded-full -z-10" />
        <ShieldAlert size={100} className="text-amber-200/50 absolute -top-12 -left-12 -z-10 -rotate-12" />
        <div className="relative">
          <span className="text-9xl font-black text-amber-500 tracking-tighter drop-shadow-sm">
            403
          </span>
          <Lock className="absolute -bottom-2 -right-2 text-slate-700 bg-white border border-slate-200 rounded-full p-2 shadow-md" size={36} />
        </div>
      </div>

      {/* Título e Feedback */}
      <h1 className="text-2xl font-black text-slate-900 tracking-tight text-center w-full">
        Acesso restrito
      </h1>

      <p className="mt-4 text-sm text-slate-500 leading-relaxed font-medium text-center">
        {user
          ? `Desculpe, ${user.nome.split(' ')[0]}. Seu perfil de ${user.perfil} não possui as permissões necessárias para visualizar este recurso.`
          : 'Sessão não identificada. Por favor, realize o login para acessar as ferramentas de performance CDA.'}
      </p>

      {/* Ações Dinâmicas */}
      <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full justify-center">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-800 hover:bg-slate-50 transition-all active:scale-95 shadow-sm"
        >
          <ArrowLeft size={18} />
          Voltar
        </button>

        <button
          type="button"
          onClick={handlePrimaryAction}
          className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-500/5 transition-all active:scale-95"
        >
          {isAuthenticated ? <Home size={18} /> : <Lock size={18} />}
          {isAuthenticated ? 'Início' : 'Fazer Login'}
        </button>
      </div>

      {/* Badge de Depuração do Perfil */}
      {user && (
        <div className="mt-12 flex items-center gap-2 px-4 py-2 bg-slate-100 border border-slate-200 rounded-full text-left">
          <div className="w-2 h-2 rounded-full bg-amber-500" />
          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
            Perfil Atual: {user.perfil}
          </span>
        </div>
      )}
    </div>
  );
};

export default UnauthorizedPage;