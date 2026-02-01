import React, { useState, useEffect } from 'react';
import { 
  Activity, Zap, Clock, ShieldCheck, 
  Gauge, ChevronRight, Battery, Calendar, Orbit, Radiation,
  UserCheck, FileText
} from 'lucide-react';

const PericiaCard = ({ data, telemetria = [] }) => {
  const [logSelecionado, setLogSelecionado] = useState(null);

  useEffect(() => {
    if (data) setLogSelecionado(data);
  }, [data]);

  if (!data) return (
    <div className="bg-slate-950 border-2 border-slate-900 p-20 rounded-[40px] text-center">
      <div className="flex justify-center mb-4"><Radiation className="text-slate-800 animate-spin-slow" size={40} /></div>
      <p className="text-slate-700 font-mono text-[10px] uppercase tracking-[0.5em]">Aguardando Telemetria...</p>
    </div>
  );

  const render = {
    // TIPO simplificado: Sem underline, sem código
    tipo: (logSelecionado?.tipoEvento || "Registro").replace(/_/g, ' ').toUpperCase(),
    
    isTecnico: ["ACIDENTE", "CAPOTAMENTO", "TOMBAMENTO", "COLISAO", "ALERTA", "IMPACTO"].some(t => 
      (logSelecionado?.tipoEvento || "").toUpperCase().includes(t)
    ),

    gForce: Number(logSelecionado?.gForce || logSelecionado?.forcaG || 0),
    vel: Number(logSelecionado?.velocidade || 0),
    incX: Number(logSelecionado?.incX || 0),
    incY: Number(logSelecionado?.incY || 0),
    sirene: (logSelecionado?.statusSirene === "ON") ? "LIGADA" : "DESLIGADA",
    responsavel: logSelecionado?.nomeResponsavel || logSelecionado?.usuario || "SISTEMA",
    descricao: logSelecionado?.descricao || logSelecionado?.justificativa || "Registro automático de sensores.",
    bateria: Number(logSelecionado?.nivelBateria || data?.nivelBateria || 0),
    
    // Simplificando o timestamp
    get dataFormatada() {
      const ts = logSelecionado?.dataHora || logSelecionado?.dataOcorrencia;
      return ts ? new Date(ts).toLocaleString('pt-BR') : '---';
    }
  };

  const isCritical = render.gForce > 2.5;

  return (
    <div className={`relative overflow-hidden rounded-[3rem] border-b-8 transition-all duration-700 shadow-2xl ${isCritical ? 'border-red-600 bg-slate-950' : 'border-blue-600 bg-slate-950'}`}>
      
      <div className="relative z-10 p-8">
        {/* HEADER LIMPO */}
        <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-6">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${isCritical ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}>
              {render.isTecnico ? <Orbit size={24} /> : <ShieldCheck size={24} />}
            </div>
            <div>
              <h2 className="text-white font-black text-2xl tracking-tighter uppercase italic">
                {render.isTecnico ? "Análise de Impacto" : "Evento de Auditoria"}
              </h2>
              <span className="text-[10px] font-mono text-blue-500/60 font-bold uppercase tracking-widest">
                {render.dataFormatada}
              </span>
            </div>
          </div>
          <div className="bg-slate-900 px-4 py-2 rounded-xl border border-white/5 flex flex-col items-center">
            <Battery size={14} className="text-blue-500" />
            <span className="text-[10px] font-black text-white">{render.bateria.toFixed(1)}V</span>
          </div>
        </div>

        {/* ÁREA DE DADOS SEM STATUS CRU */}
        <div className="mb-10">
          {render.isTecnico ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-900 p-6 rounded-[2rem] border border-white/5 text-center">
                <p className="text-slate-500 text-[9px] font-black uppercase mb-2">Força G</p>
                <span className={`text-5xl font-black ${isCritical ? 'text-red-500' : 'text-white'}`}>{render.gForce.toFixed(2)}</span>
              </div>
              <div className="bg-slate-900 p-6 rounded-[2rem] border border-white/5 text-center">
                <p className="text-slate-500 text-[9px] font-black uppercase mb-2">Velocidade</p>
                <span className="text-5xl font-black text-white">{Math.round(render.vel)} <small className="text-xs">KM/H</small></span>
              </div>
              <div className="bg-slate-900 p-6 rounded-[2rem] border border-white/5 text-center flex flex-col justify-center">
                <p className="text-slate-500 text-[9px] font-black uppercase mb-2">Sirene</p>
                <span className="text-lg font-black text-blue-400">{render.sirene}</span>
              </div>
              <div className="bg-slate-900 p-6 rounded-[2rem] border border-white/5 text-center flex flex-col justify-center">
                <p className="text-slate-500 text-[9px] font-black uppercase mb-2">Inclinação</p>
                <span className="text-lg font-black text-emerald-500">{render.incX}° / {render.incY}°</span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-900/80 p-6 rounded-[2.5rem] border border-blue-500/20 flex items-center gap-6">
                <div className="p-4 bg-blue-500/10 rounded-2xl text-blue-400"><UserCheck size={32} /></div>
                <div>
                  <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest">Responsável</p>
                  <h3 className="text-2xl font-black text-white italic uppercase">{render.responsavel}</h3>
                </div>
              </div>
              <div className="bg-slate-900/80 p-6 rounded-[2.5rem] border border-blue-500/20 flex items-center gap-6">
                <div className="p-4 bg-emerald-500/10 rounded-2xl text-emerald-400"><FileText size={32} /></div>
                <div>
                  <p className="text-emerald-500/50 text-[9px] font-black uppercase tracking-widest">Descrição</p>
                  <p className="text-slate-200 text-sm font-medium italic">"{render.descricao}"</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* TABELA DE REGISTROS LIMPA */}
        <div className="bg-black/60 rounded-[2rem] border border-white/5 overflow-hidden">
          <div className="max-h-60 overflow-y-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[9px] text-slate-600 uppercase border-b border-white/5">
                  <th className="px-8 py-3">Linha do Tempo</th>
                  <th className="text-center">KM/H</th>
                  <th className="text-center">G-FORCE</th>
                  <th className="px-8 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.02]">
                {telemetria.map((log, idx) => {
                  const isSelected = logSelecionado?.id === log.id || logSelecionado?.uuid === log.uuid;
                  const gVal = Number(log.gForce || log.forcaG || 0);
                  const hora = new Date(log.dataHora || log.dataOcorrencia).toLocaleTimeString('pt-BR');
                  
                  return (
                    <tr key={idx} onClick={() => setLogSelecionado(log)} 
                        className={`cursor-pointer transition-all ${isSelected ? 'bg-blue-600/10' : 'hover:bg-white/5'}`}>
                      <td className="px-8 py-3">
                        <div className="flex flex-col">
                          <span className={`text-[10px] font-black ${isSelected ? 'text-blue-400' : 'text-slate-400'}`}>
                            {(log.tipoEvento || "Log").replace(/_/g, ' ').toUpperCase()}
                          </span>
                          <span className="text-[9px] text-slate-600">{hora}</span>
                        </div>
                      </td>
                      <td className="text-center text-xs font-mono text-slate-300">
                        {Math.round(log.velocidade || 0)}
                      </td>
                      <td className="text-center text-xs font-mono">
                        <span className={gVal > 2.5 ? 'text-red-500 font-bold' : 'text-blue-400'}>{gVal.toFixed(1)}G</span>
                      </td>
                      <td className="px-8 text-right">
                         <ChevronRight size={14} className={isSelected ? "text-blue-400" : "text-slate-800"} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PericiaCard;

// --- RESUMO DO COMPONENTE ---
/**
 * 1. LIMPEZA DE STATUS: Removidos todos os códigos técnicos de status (como EM_ANALISE) da visualização direta, trocando por descrições amigáveis e formatação limpa.
 * 2. FOCO PERICIAL: A interface prioriza agora a telemetria pura (G-Force, Velocidade, Inclinação) e a responsabilidade humana.
 * 3. INTERAÇÃO SIMPLIFICADA: Ao selecionar um ponto na linha do tempo, os gauges superiores refletem o estado físico sem poluição visual.
 * 4. FORMATAÇÃO AUTOMÁTICA: Substitui caracteres especiais (underlines) por espaços e garante que a leitura seja fluida para o operador.
 */