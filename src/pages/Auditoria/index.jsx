import React from 'react';
import { FileSearch, Download, History } from 'lucide-react';

const Auditoria = () => {
  return (
    <div className="space-y-6">
      {/* Cabeçalho da Página */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-white uppercase tracking-tight">
            Módulo de Auditoria
          </h1>
          <p className="text-slate-500 text-sm">Histórico e geração de laudos técnicos da frota.</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transition-all">
          <Download size={18} />
          EXPORTAR RELATÓRIO
        </button>
      </div>

      {/* Grid de Exemplo de Logs */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-slate-800/50 flex items-center gap-2 text-blue-400">
          <History size={20} />
          <span className="font-bold text-xs uppercase tracking-widest">Logs de Eventos Recentes</span>
        </div>
        
        <div className="p-8 text-center">
          <FileSearch size={48} className="mx-auto text-slate-700 mb-4" />
          <p className="text-slate-500 font-mono text-sm">Aguardando conexão com a base de dados do Spring Boot...</p>
        </div>
      </div>
    </div>
  );
};

export default Auditoria;

/**
 * --- O QUE ESTE CÓDIGO FAZ ---
 * 1. ESTRUTURA INICIAL: Cria a interface visual do módulo de auditoria com um cabeçalho e 
 * uma área de listagem (placeholder).
 * 2. COMPONENTIZAÇÃO: Utiliza ícones do Lucide para manter a identidade visual 
 * "High-Tech" do restante do projeto.
 * 3. FEEDBACK: Já deixa uma mensagem clara de que o componente está pronto para 
 * receber os dados que virão do Backend Java.
 */