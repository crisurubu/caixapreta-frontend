import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';

const MainLayout = ({ children }) => {
  // Estado que controla se a sidebar está expandida
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#1e1f22] text-slate-300">
      {/* Passamos o estado para a Sidebar saber como se comportar */}
      <Sidebar isExpanded={isExpanded} />

      {/* A margem esquerda agora é dinâmica: 14 unidades se fechada, 64 se aberta */}
      <div className={`flex-1 flex flex-col h-screen overflow-hidden transition-all duration-300 ${isExpanded ? 'ml-64' : 'ml-14'}`}>
        {/* Passamos a função de inverter o estado para a Navbar */}
        <Navbar onToggle={() => setIsExpanded(!isExpanded)} isExpanded={isExpanded} />
        
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default MainLayout;

/**
 * --- O QUE ESTE CÓDIGO FAZ ---
 * 1. ESTADO COMPARTILHADO: Centraliza o controle da Sidebar no pai (Layout).
 * 2. LAYOUT DINÂMICO: Ajusta a margem do conteúdo principal (ml-14 vs ml-64) 
 * em sincronia com o movimento da barra lateral.
 */