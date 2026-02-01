import React from 'react';
import { User, ShieldCheck, Unlock, Clock, AlertCircle, Terminal, Hash } from 'lucide-react';

const TimelineCustodia = ({ eventos = [] }) => {
  // 🛡️ Fallback: Aguardando interação com a TabelaAuditoria
  if (!eventos || eventos.length === 0) return (
    <div className="h-full flex flex-col items-center justify-center p-10 border-2 border-dashed border-slate-800 rounded-[2.5rem] bg-slate-950/20">
      <div className="relative mb-6">
        <Clock className="text-slate-800 animate-pulse" size={60} />
      </div>
      <h3 className="text-slate-500 font-black text-[11px] uppercase tracking-[0.4em] text-center">
        Aguardando Seleção de Protocolo
      </h3>
      <p className="text-slate-600 text-[9px] mt-2 font-mono uppercase text-center">
        Selecione um evento na central para carregar a custódia
      </p>
    </div>
  );

  // 1. FILTRAGEM E ORDENAÇÃO: Removemos o "LIBERADO_PARA_SAIDA" e ordenamos pelo tempo
  const eventosNarrativos = eventos
    .filter(ev => {
      const tipo = (ev.tipoEvento || "").toUpperCase();
      return tipo !== "LIBERADO_PARA_SAIDA" && tipo !== "STATUS_SISTEMA";
    })
    .sort((a, b) => new Date(a.dataOcorrencia) - new Date(b.dataOcorrencia));

  return (
    <div className="h-full flex flex-col bg-slate-950/40 rounded-[2.5rem] border border-slate-800/50 backdrop-blur-xl overflow-hidden shadow-2xl">
      {/* HEADER DA TIMELINE */}
      <div className="p-6 border-b border-slate-800/50 bg-slate-900/20 flex justify-between items-center">
        <div>
          <h2 className="text-white font-black text-xs uppercase tracking-widest flex items-center gap-2">
            <Terminal size={14} className="text-blue-500" /> Histórico de Vida do Protocolo
          </h2>
          <p className="text-slate-500 text-[9px] font-mono mt-1 uppercase">
            {eventosNarrativos.length} Pontos de Controle Validados
          </p>
        </div>
      </div>

      {/* ÁREA DA LINHA DO TEMPO */}
      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        <div className="relative">
          {/* Linha Vertical Conectora */}
          <div className="absolute left-6 top-4 bottom-4 w-[2px] bg-gradient-to-b from-blue-500 to-emerald-500 opacity-20" />

          <div className="space-y-10">
            {eventosNarrativos.map((ev, idx) => {
              const tipo = ev.tipoEvento?.toUpperCase() || "";
              
              // Semântica Visual Limpa
              const isCritico = tipo.includes('ACIDENTE') || tipo.includes('TOMBAMENTO') || tipo.includes('ALERTA');
              const isHumano = tipo.includes('AUTORIZACAO') || tipo.includes('APROVACAO') || tipo.includes('SOLICITACAO') || tipo.includes('DESTRAVA');
              const isSistema = tipo.includes('AUTOMATICA') || tipo.includes('RETORNO');

              return (
                <div key={idx} className="relative pl-14 group">
                  
                  {/* ÍCONE DE STATUS (O LACRE) */}
                  <div className={`absolute left-2 top-0 w-9 h-9 rounded-full border-4 border-slate-950 z-20 flex items-center justify-center transition-all group-hover:scale-110 shadow-2xl ${
                      isCritico ? 'bg-red-600' :
                      isHumano ? 'bg-blue-600' :
                      isSistema ? 'bg-emerald-600' : 'bg-slate-700'
                    }`}>
                    {isCritico && <AlertCircle size={16} className="text-white" />}
                    {isHumano && <ShieldCheck size={16} className="text-white" />}
                    {isSistema && <Unlock size={16} className="text-white" />}
                    {!isCritico && !isHumano && !isSistema && <Clock size={16} className="text-white" />}
                  </div>

                  {/* BOX DE CONTEÚDO */}
                  <div className="bg-slate-900/40 border border-slate-800/60 p-5 rounded-[2rem] hover:border-slate-700 transition-all">
                    
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="text-blue-500 font-mono text-[10px] font-bold">
                          {new Date(ev.dataOcorrencia).toLocaleString('pt-BR')}
                        </span>
                        <h4 className={`text-sm font-black uppercase tracking-tight mt-0.5 ${isCritico ? 'text-red-500' : 'text-white'}`}>
                          {ev.tipoEvento?.replace(/_/g, ' ')}
                        </h4>
                      </div>
                    </div>

                    {/* Descrição Narrativa (O que o perito lê) */}
                    <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/40 mb-4 shadow-inner">
                      <p className="text-slate-400 text-[11px] leading-relaxed italic">
                        "{ev.descricao || "Evento registrado nos protocolos de segurança da viatura."}"
                      </p>
                    </div>

                    {/* Dados de Responsabilidade */}
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center">
                          <User size={12} className="text-slate-400" />
                        </div>
                        <span className="text-slate-300 text-[10px] font-bold uppercase">
                          {ev.nomeResponsavel || "SISTEMA"}
                        </span>
                      </div>
                    </div>

                    {/* LACRE DIGITAL (Opcional - Apenas se houver Hash) */}
                    {ev.hashIntegridade && (
                      <div className="mt-4 pt-4 border-t border-slate-800/50">
                        <div className="flex items-center gap-2 mb-2">
                          <Hash size={10} className="text-slate-600" />
                          <span className="text-[8px] font-black text-slate-700 uppercase">Assinatura Digital de Custódia</span>
                        </div>
                        <div className="font-mono text-[9px] text-blue-900/60 break-all select-none">
                          {ev.hashIntegridade}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimelineCustodia;

// --- RESUMO DO CÓDIGO ---
/**
 * 1. ELIMINAÇÃO DE RUÍDO: O filtro removeu o status "LIBERADO PARA SAIDA", focando apenas em eventos que alteram o estado jurídico ou físico da viatura.
 * 2. CUSTÓDIA NARRATIVA: Transforma tipos de eventos crus (ex: SOLICITACAO_DESTRAVA) em nomes legíveis (SOLICITACAO DESTRAVA).
 * 3. IDENTIFICAÇÃO DE AGENTE: Destaca o responsável (humano ou sistema) por cada ponto de controle na linha do tempo.
 * 4. INTEGRIDADE: Mantém o Hash de integridade de forma discreta no final de cada box, garantindo que o dado é pericial, mas sem poluir a leitura do histórico.
 */