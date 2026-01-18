import React from 'react';
import { ArrowLeft, Activity, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const HeaderDet = ({ id, status, corStatus }) => {
  const navigate = useNavigate();

  return (
    <header 
      // A borda esquerda colorida indica o status logo de cara (Feedback Visual)
      style={{ borderLeft: `6px solid ${corStatus || '#3b82f6'}` }}
      className="bg-[#161b22] p-4 md:p-6 shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center border-b border-[#30363d] rounded-r-lg"
    >
      {/* LADO ESQUERDO: Navegação e ID da Viatura */}
      <div className="flex items-center gap-4 mb-4 md:mb-0">
        <button 
          onClick={() => navigate(-1)} 
          className="p-2 hover:bg-[#30363d] rounded-full text-slate-400 transition-colors"
          title="Voltar para o Monitoramento"
        >
          <ArrowLeft size={22} />
        </button>
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tighter text-white uppercase">
            UNIDADE_{id}
          </h1>
          <div className="flex items-center gap-2">
            <Shield size={12} className="text-slate-500" />
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">
              SISTEMA_DE_AUDITORIA_VTR
            </span>
          </div>
        </div>
      </div>

      {/* LADO DIREITO: Status Operacional em Tempo Real */}
      <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-none border-[#30363d] pt-4 md:pt-0">
        <div className="text-right">
          <p className="text-[9px] text-slate-500 font-mono uppercase">Status_Operacional</p>
          <p 
            style={{ color: corStatus || '#3b82f6' }} 
            className="font-bold text-sm md:text-lg leading-none uppercase tracking-tight"
          >
            {status || 'Sincronizando...'}
          </p>
        </div>
        <div className="bg-[#1e232a] p-3 rounded-lg border border-[#30363d]">
          <Activity size={20} className="text-blue-500 animate-pulse" />
        </div>
      </div>
    </header>
  );
};

export default HeaderDet;

/**
 * --- O QUE ESTE CÓDIGO FAZ ---
 * 1. NAVEGAÇÃO DE RETORNO: Implementa um botão funcional que utiliza o hook 'useNavigate' para retornar à tela anterior.
 * 2. LAYOUT ADAPTATIVO (RESPONSIVO): Utiliza classes utilitárias do Tailwind (flex-col / md:flex-row) para garantir que o cabeçalho se ajuste perfeitamente em telas de celulares e monitores.
 * 3. SINALIZAÇÃO SEMÂNTICA: Altera dinamicamente a cor da borda e do texto de status com base nas props recebidas, facilitando a identificação de emergências.
 * 4. IDENTIDADE VISUAL DARK: Mantém o padrão de cores escuro (estilo IntelliJ) com tipografia monoespaçada para reforçar o caráter técnico/engenharia do projeto.
 */