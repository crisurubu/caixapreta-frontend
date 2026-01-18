import React from 'react';

const Footer = () => {
  return (
    <footer className="h-8 bg-[#2b2d30] border-t border-[#323232] flex items-center justify-between px-6 text-[10px] text-slate-500 font-mono">
      <div>
        DESENVOLVIDO POR: <span className="text-slate-300">CRISTIANO MACHADO NUNES BISPO</span> - ENGENHEIRO DA COMPUTAÇÃO
      </div>
      <div className="flex items-center gap-3">
        <span className="bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded">FRONTEND V2.0</span>
        <span className="text-[#323232]">|</span>
        <span>2026</span>
      </div>
    </footer>
  );
};

export default Footer;

/**
 * --- O QUE ESTE CÓDIGO FAZ ---
 * 1. CRÉDITOS PROFISSIONAIS: Fixa sua assinatura de engenharia em todas as páginas.
 * 2. VERSIONAMENTO: Exibe a versão atual do sistema no padrão de sistemas industriais.
 */