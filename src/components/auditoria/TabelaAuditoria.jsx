import React, { useMemo, useState } from 'react';
import { Calendar, ChevronDown, ChevronRight, Activity, AlertTriangle, HardDrive, Loader2, FileSearch, Eye } from 'lucide-react';

const TabelaAuditoria = ({ logs, onSelect, activeUuid, filtroData, setFiltroData, loading }) => {
  const [gruposAbertos, setGruposAbertos] = useState({});

  const formatarHora = (dataRaw) => {
    if (!dataRaw) return "--:--";
    const d = new Date(dataRaw);
    return isNaN(d.getTime()) ? "--:--" : d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

 const incidentesAgrupados = useMemo(() => {
    const grupos = [];
    const memoriaVTR = {};
    
    // Normaliza a data do filtro para garantir comparação limpa
    const dataFiltroFormatada = String(filtroData).trim();

    logs.forEach(log => {
      // Pega qualquer variação de nome de coluna de data
      const dataBruta = log.dataOcorrencia || log.DATA_HORA || log.DATA_OCORRENCIA || "";
      
      // Extrai apenas o YYYY-MM-DD, independente se tem 'T' ou espaço
      const dataDoLog = dataBruta.substring(0, 10); 

      // 🔍 O FILTRO REAL: Se a data não bater exatamente, pula o log
      if (dataDoLog !== dataFiltroFormatada) return;

      let vtr = log.prefixo || "S/V";
      if (!memoriaVTR[vtr]) {
        memoriaVTR[vtr] = { id: vtr, vtr, eventos: [], temSinistro: false };
        grupos.push(memoriaVTR[vtr]);
      }
      
      const tipo = String(log.tipoEvento || "").toUpperCase();
      if (tipo.includes('ACIDENTE') || tipo.includes('TOMBAMENTO')) {
        memoriaVTR[vtr].temSinistro = true;
      }

      memoriaVTR[vtr].eventos.push({
        ...log,
        displayTipo: tipo.replace(/_/g, ' '),
        displayHora: formatarHora(dataBruta)
      });
    });

    return grupos.sort((a, b) => b.temSinistro - a.temSinistro || a.vtr.localeCompare(b.vtr));
  }, [logs, filtroData]); // Garante que re-processa ao mudar a data ou os logs

  return (
    <div className="bg-[#161b22] border border-white/5 rounded-[2.5rem] overflow-hidden flex flex-col h-[600px]">
      <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black/20">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Eventos do Dia</h2>
        <div className="flex items-center gap-3 bg-slate-900 px-4 py-2 rounded-xl border border-white/10">
          <Calendar size={14} className="text-blue-500" />
          <input 
            type="date" 
            value={filtroData}
            onChange={(e) => setFiltroData(e.target.value)}
            className="bg-transparent text-[11px] font-bold text-white outline-none [color-scheme:dark]"
          />
        </div>
      </div>

      <div className="overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full py-20 text-blue-500">
            <Loader2 className="animate-spin mb-2" size={32} />
            <span className="text-[10px] font-black uppercase tracking-widest">Sincronizando...</span>
          </div>
        ) : incidentesAgrupados.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-600">
            <FileSearch size={40} className="mb-4 opacity-20" />
            <span className="text-[10px] font-black uppercase tracking-widest">Nenhum registro encontrado</span>
          </div>
        ) : (
          incidentesAgrupados.map(grupo => (
            <div key={grupo.id} className="border border-white/5 rounded-3xl overflow-hidden bg-black/10">
              <div 
                onClick={() => setGruposAbertos(p => ({...p, [grupo.id]: !p[grupo.id]}))}
                className="p-4 flex items-center justify-between cursor-pointer hover:bg-white/5"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${grupo.temSinistro ? 'bg-red-500/20 text-red-500' : 'bg-blue-500/20 text-blue-500'}`}>
                    {grupo.temSinistro ? <AlertTriangle size={18} /> : <HardDrive size={18} />}
                  </div>
                  <span className="font-black text-sm text-white uppercase">{grupo.vtr}</span>
                </div>
                {gruposAbertos[grupo.id] ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              </div>
              
              {gruposAbertos[grupo.id] && (
                <div className="p-2 space-y-1 bg-black/20">
                  {grupo.eventos.map(ev => (
                    <div 
                      key={ev.uuid}
                      onClick={() => onSelect(ev.uuid)}
                      className={`p-3 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${activeUuid === ev.uuid ? 'bg-blue-600 text-white' : 'hover:bg-white/5 text-slate-400'}`}
                    >
                      <div className="flex items-center gap-3">
                        <Activity size={14} />
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black uppercase">{ev.displayTipo}</span>
                          <span className="text-[8px] font-mono opacity-60">{ev.displayHora}</span>
                        </div>
                      </div>
                      <Eye size={14} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TabelaAuditoria;