import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from '../components/Header';
import { Sidebar } from '../components/Sidebar';
import { AvaliacaoProvider } from '../contexts/AvaliacaoContext';

/**
 * DashboardLayout
 * -------------------------------------------------
 * Layout estrutural da aplicação CDA 2026 com visual premium e responsivo
 */
export const DashboardLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen w-full bg-slate-50 overflow-hidden font-sans antialiased selection:bg-indigo-600/10 selection:text-indigo-900 relative">
      

      {/* Sidebar Responsiva */}
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex flex-1 min-w-0 flex-col relative overflow-hidden z-10">

        {/* Header com toggle de menu móvel */}
        <Header onMenuToggle={() => setMobileOpen(!mobileOpen)} />

        {/* Conteúdo principal */}
        <main
          role="main"
          className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth bg-transparent flex flex-col"
        >
          <div className="flex-1 w-full max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8 animate-in fade-in slide-in-from-bottom-2 duration-700">

            {/* Contexto de Avaliação */}
            <AvaliacaoProvider>
              <Outlet />
            </AvaliacaoProvider>

          </div>

          {/* Rodapé */}
          <footer className="px-10 py-8 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] text-right mt-auto border-t border-slate-200/50">
            CDA 2026 · Projeto Integrador · Ambiente demonstrativo
          </footer>
        </main>
      </div>
    </div>
  );
};
