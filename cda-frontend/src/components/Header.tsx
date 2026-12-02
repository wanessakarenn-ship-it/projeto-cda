import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { getVisibleNavItems } from '../config/navigation';

interface HeaderProps { onMenuToggle?: () => void; }

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const section = getVisibleNavItems(user?.perfil)
    .filter(item => pathname === item.path || (item.path !== '/' && pathname.startsWith(item.path + '/')))
    .sort((a,b) => b.path.length - a.path.length)[0];
  const initials = (user?.nome || 'Usuário').trim().split(/\s+/).map(n => n[0]).join('').slice(0,2).toUpperCase();
  return <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 shrink-0 z-40">
    <div className="flex items-center gap-3 min-w-0">
      <button type="button" onClick={onMenuToggle} aria-label="Abrir menu" className="p-2 rounded-lg md:hidden"><Menu size={20}/></button>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">CDA · People & Performance</p>
        <h2 className="text-sm font-semibold text-slate-900 truncate">{section?.label || 'Espaço de trabalho'}</h2>
      </div>
    </div>
    <div className="flex items-center gap-3 shrink-0">
      <span className="hidden lg:inline text-xs border border-slate-200 rounded-full px-3 py-1 text-slate-600">Ambiente demonstrativo</span>
      <div className="text-right hidden sm:block"><p className="text-sm font-semibold">{user?.nome || 'Usuário'}</p><p className="text-xs text-slate-500">{user?.perfil}</p></div>
      <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center text-xs font-bold">{initials}</div>
    </div>
  </header>;
};
