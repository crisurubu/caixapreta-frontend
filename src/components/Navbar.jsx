import React, { useState, useEffect } from 'react';
import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

const Navbar = ({ onToggle, isExpanded }) => {
  const [time, setTime] = useState(new Date().toLocaleTimeString());
  const userRole = localStorage.getItem('user_role');

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-10 bg-[#2b2d30] border-b border-[#323232] flex items-center justify-between px-2 text-[11px] font-medium uppercase tracking-wider text-slate-500">
      <div className="flex items-center gap-3">
        {/* BOTÃO ESTILO IDE PARA ABRIR/FECHAR */}
        <button 
          onClick={onToggle}
          className="p-1.5 hover:bg-[#393b40] rounded transition-colors text-slate-400 hover:text-white"
          title={isExpanded ? "Recolher Menu" : "Expandir Menu"}
        >
          {isExpanded ? <PanelLeftClose size={18} /> : <Menu size={18} />}
        </button>

        <span className="text-[#323232]">|</span>
        <span>Sessão: <span className="text-blue-400 font-bold">{userRole}</span></span>
        <span className="text-[#323232]">|</span>
        <span className="font-mono">{time}</span>
      </div>

      <div className="flex items-center gap-2 pr-4">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
        <span className="text-green-500/80 italic lowercase font-mono">system.status(stable)</span>
      </div>
    </header>
  );
};

export default Navbar;

/**
 * --- O QUE ESTE CÓDIGO FAZ ---
 * 1. GATILHO DE INTERFACE: O botão utiliza a função 'onToggle' recebida via props 
 * para avisar ao Layout que o usuário quer mudar a visualização.
 * 2. ÍCONES DINÂMICOS: Troca o ícone de 'Menu' para 'PanelClose' para dar 
 * feedback visual ao usuário, igual às IDEs modernas.
 */