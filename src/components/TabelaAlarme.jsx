import React, { useState, useMemo } from 'react';
import { Calendar, Layers, MapPin, Gauge, ChevronDown, ChevronRight, Activity, ShieldCheck, Lock } from 'lucide-react';

// ✅ Adicionamos 'historicoVida' nas props para receber os dados da outra tabela
const TabelaAlarmes = ({ logs = [], historicoVida = [], onGerarLaudo, onAbrirDestrava, viatura }) => {
  const [filtroData, setFiltroData] = useState(new Date().toLocaleDateString('sv-SE'));
  const [expandidos, setExpandidos] = useState({});

  const toggleLinha = (id) => {
    setExpandidos(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const normalizarLog = (l) => {
    if (!l) return {};

    const uuidLog = l.UUID || l.uuid;
    
    // Filtro otimizado
    const registrosDesteAlarme = (historicoVida || []).filter(h => 
      h && (h.uuidEventoOrigem === uuidLog || h.uuid_evento_origem === uuidLog)
    );

    // Definimos o registro que contém a auditoria
    const registroFinal = registrosDesteAlarme.find(h => 
      h.tipoEvento === 'AUTORIZACAO_MANUTENCAO' || h.TIPO_EVENTO === 'AUTORIZACAO_MANUTENCAO'
    ) || registrosDesteAlarme[0];

    return {
      gForce: parseFloat(l.G_FORCE || l.g_force || l.gForce || 0),
      incX: l.INCX || l.incx || l.incX || 0,
      incY: l.INCY || l.incy || l.incY || 0,
      latitude: l.LATITUDE || l.latitude || 0,
      longitude: l.LONGITUDE || l.longitude || 0,
      bateria: l.NIVEL_BATERIA || l.nivel_bateria || l.nivelBateria || 0,
      velocidade: l.VELOCIDADE || l.velocidade || 0,
      dataHora: l.DATA_HORA || l.data_hora || l.dataHora || l.dataCompleta,
      id: l.ID || l.id,
      endereco: l.ENDERECO || l.endereco || 'LOCALIDADE NÃO INFORMADA',
      tipoEvento: l.TIPO_EVENTO || l.tipo_evento || l.tipoEvento || 'ALERTA',
      uuid: uuidLog,
      foiAuditado: registrosDesteAlarme.length > 0,
      hashOficial: registroFinal?.hashIntegridade || registroFinal?.HASH_INTEGRIDADE
    };
  };
  const agruparPorIncidente = (lista) => {
    if (!lista.length) return [];
    const ordenados = [...lista].sort((a, b) => new Date(a.dataHora).getTime() - new Date(b.dataHora).getTime());
    
    const incidentes = [];
    let grupoAtual = [ordenados[0]];

    for (let i = 1; i < ordenados.length; i++) {
      const tAtual = new Date(ordenados[i].dataHora).getTime();
      const tAnterior = new Date(ordenados[i-1].dataHora).getTime();
      if (tAtual - tAnterior <= 600000) { 
        grupoAtual.push(ordenados[i]);
      } else {
        incidentes.push(gerarResumoIncidente(grupoAtual));
        grupoAtual = [ordenados[i]];
      }
    }
    incidentes.push(gerarResumoIncidente(grupoAtual));
    return incidentes.reverse();
  };

  const gerarResumoIncidente = (logsDoGrupo) => {
    const principal = [...logsDoGrupo].sort((a, b) => b.gForce - a.gForce)[0];
    return {
      ...principal,
      isAgrupado: true,
      qtd: logsDoGrupo.length,
      logsFilhos: logsDoGrupo.sort((a, b) => new Date(b.dataHora) - new Date(a.dataHora))
    };
  };

  const dadosExibidos = useMemo(() => {
    const filtrados = (logs || [])
      .map(normalizarLog)
      .filter(l => new Date(l.dataHora).toLocaleDateString('sv-SE') === filtroData);
    return agruparPorIncidente(filtrados);
    // ✅ O useMemo agora observa mudanças no historicoVida também
  }, [logs, filtroData, historicoVida]);

  return (
    <div className="w-full space-y-4 animate-in fade-in duration-500">
      {/* TOOLBAR */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-[#0d1117] border border-[#30363d] shadow-2xl">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <Calendar size={18} className="text-blue-500" />
            <input 
              type="date" 
              value={filtroData}
              onChange={(e) => setFiltroData(e.target.value)}
              className="bg-[#1c2128] border border-[#444c56] text-blue-400 font-mono text-sm rounded-lg px-3 py-1.5 outline-none"
            />
          </div>
          <div className="h-8 w-[1px] bg-[#30363d]" />
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Dossiês de Incidente</span>
            <span className="text-xl font-mono text-white font-bold">{dadosExibidos.length}</span>
          </div>
        </div>
        <div className="text-[10px] text-emerald-500 font-black bg-emerald-500/10 px-4 py-1.5 rounded-full border border-emerald-500/20 tracking-tighter uppercase">
          Sincronizado com Histórico de Vida
        </div>
      </div>

      {/* TABELA */}
      <div className="overflow-hidden rounded-2xl border border-[#30363d] bg-[#0d1117] shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-slate-500 text-[10px] uppercase font-black bg-[#161b22] border-b border-[#30363d]">
              <th className="px-6 py-4 w-10"></th>
              <th className="px-4 py-4">Status / Dossiê</th>
              <th className="px-4 py-4 text-center">Horário Pico</th>
              <th className="px-4 py-4 text-center">Impacto</th>
              <th className="px-4 py-4">Localização</th>
              <th className="px-6 py-4 text-right">Ações Periciais</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#21262d]">
            {dadosExibidos.map((incidente) => {
              const keyPai = `incidente-${incidente.uuid}-${incidente.id}`;
              
              return (
                <React.Fragment key={keyPai}>
                  <tr className={`group transition-all ${expandidos[incidente.uuid] ? 'bg-blue-500/5' : 'hover:bg-white/[0.02]'}`}>
                    <td className="px-6 py-5 text-center cursor-pointer" onClick={() => toggleLinha(incidente.uuid)}>
                      {incidente.qtd > 1 ? (
                        expandidos[incidente.uuid] ? <ChevronDown size={18} className="text-blue-500" /> : <ChevronRight size={18} className="text-slate-500" />
                      ) : <Activity size={16} className="text-slate-600" />}
                    </td>
                    <td className="px-4 py-5 cursor-pointer" onClick={() => toggleLinha(incidente.uuid)}>
                      <div className="flex flex-col">
                        <span className={`font-black text-xs uppercase ${incidente.gForce > 3 ? 'text-red-500' : 'text-blue-400'}`}>
                          {incidente.qtd > 1 ? `INCIDENTE COMPULSORIO (${incidente.qtd})` : incidente.tipoEvento}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">{incidente.uuid}</span>
                      </div>
                    </td>
                    <td className="px-4 py-5 text-center font-mono">
                      <span className="text-xs text-slate-300 font-bold">{new Date(incidente.dataHora).toLocaleTimeString('pt-BR')}</span>
                    </td>
                    <td className="px-4 py-5 text-center">
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border ${incidente.gForce > 4 ? 'bg-red-500/10 border-red-500/50 animate-pulse' : 'bg-black/40 border-[#30363d]'}`}>
                          <Gauge size={14} className={incidente.gForce > 4 ? 'text-red-500' : 'text-slate-500'} />
                          <span className={`text-xs font-black ${incidente.gForce > 4 ? 'text-red-500' : 'text-white'}`}>{incidente.gForce.toFixed(3)}G</span>
                      </div>
                    </td>
                    <td className="px-4 py-5">
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase">
                        <MapPin size={12} className="text-blue-500" />
                        <span className="line-clamp-1">{incidente.endereco}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        
                        {incidente.foiAuditado ? (
                          <button 
                            // ✅ Enviamos o hashOficial que extraímos do histórico para o PDF
                            onClick={() => onGerarLaudo(incidente.logsFilhos, viatura, incidente.hashOficial)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all flex items-center gap-2 shadow-lg shadow-emerald-900/20"
                          >
                            <Layers size={16} /> DOWNLOAD LAUDO
                          </button>
                        ) : (
                          <button 
                            onClick={() => onAbrirDestrava(incidente)}
                            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all flex items-center gap-2 shadow-lg shadow-blue-900/20"
                          >
                            Destravar <ShieldCheck size={14} />
                          </button>
                        )}

                      </div>
                    </td>
                  </tr>
                  {/* ... resto dos logs filhos permanece igual */}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TabelaAlarmes;