import React, { useState, useMemo } from 'react';
import { FileText, AlertTriangle, Calendar, Layers, MapPin, List, Boxes, Gauge, Activity, Battery } from 'lucide-react';

const TabelaAlarmes = ({ logs = [], onGerarLaudo }) => {
  const [filtroData, setFiltroData] = useState(new Date().toLocaleDateString('sv-SE'));
  const [modoConsolidado, setModoConsolidado] = useState(false);

  // --- NORMALIZAÇÃO: Garante que o código leia os dados independente do banco ---
  const normalizarLog = (l) => ({
    gForce: l.G_FORCE || l.g_force || l.gForce || 0,
    incX: l.INCX || l.incx || l.incX || 0,
    latitude: l.LATITUDE || l.latitude || 0,
    longitude: l.LONGITUDE || l.longitude || 0,
    bateria: l.NIVEL_BATERIA || l.nivel_bateria || l.nivelBateria || 0,
    velocidade: l.VELOCIDADE || l.velocidade || 0,
    dataHora: l.DATA_HORA || l.data_hora || l.dataHora || l.dataCompleta,
    id: l.ID || l.id,
    viaturaId: l.VIATURA_ID || l.viatura_id,
    endereco: l.ENDERECO || l.endereco || 'LOCALIDADE NAO INFORMADA',
    tipoEvento: l.TIPO_EVENTO || l.tipo_evento || l.tipoEvento || 'ALERTA',
    uuid: l.UUID || l.uuid || 'S-UUID-NULL'
  });

  const formatarDataPericial = (dataISO) => {
    if (!dataISO) return { data: '---', hora: '---', comparavel: '' };
    const dataObj = new Date(dataISO);
    return {
      data: dataObj.toLocaleDateString('pt-BR'),
      hora: dataObj.toLocaleTimeString('pt-BR'),
      comparavel: dataObj.toLocaleDateString('sv-SE')
    };
  };

  // --- LÓGICA DE AGRUPAMENTO ---
  const agruparPorIncidente = (lista) => {
    if (!lista.length) return [];
    const ordenados = [...lista].sort((a, b) => new Date(a.dataHora).getTime() - new Date(b.dataHora).getTime());
    
    const grupos = [];
    let atual = [ordenados[0]];

    for (let i = 1; i < ordenados.length; i++) {
      const tAtual = new Date(ordenados[i].dataHora).getTime();
      const tAnterior = new Date(ordenados[i-1].dataHora).getTime();
      if (tAtual - tAnterior <= 600000) {
        atual.push(ordenados[i]);
      } else {
        grupos.push({ ...atual[0], isConsolidado: true, logsInternos: [...atual], qtd: atual.length });
        atual = [ordenados[i]];
      }
    }
    grupos.push({ ...atual[0], isConsolidado: true, logsInternos: [...atual], qtd: atual.length });
    return grupos.reverse();
  };

  const dadosExibidos = useMemo(() => {
    // Primeiro normalizamos todos os logs que chegam do banco
    const logsNormalizados = (logs || []).map(normalizarLog);
    
    const filtrados = logsNormalizados.filter(l => 
      formatarDataPericial(l.dataHora).comparavel === filtroData
    );

    return modoConsolidado ? agruparPorIncidente(filtrados) : filtrados.sort((a, b) => new Date(b.dataHora) - new Date(a.dataHora));
  }, [logs, filtroData, modoConsolidado]);

  return (
    <div className="w-full space-y-4">
      {/* TOOLBAR */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-[#0d1117] border border-[#30363d]">
        <div className="flex items-center gap-4">
          <Calendar size={16} className="text-blue-500" />
          <input 
            type="date" 
            value={filtroData}
            onChange={(e) => setFiltroData(e.target.value)}
            className="bg-[#1c2128] border border-[#444c56] text-blue-400 font-mono text-sm rounded-lg px-2 py-1 outline-none"
          />
        </div>

        <button
          onClick={() => setModoConsolidado(!modoConsolidado)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg border font-black text-[10px] uppercase transition-all ${
            modoConsolidado ? "bg-emerald-500/20 border-emerald-500 text-emerald-400" : "bg-[#1c2128] border-[#30363d] text-slate-400"
          }`}
        >
          {modoConsolidado ? <Boxes size={14} /> : <List size={14} />}
          {modoConsolidado ? "Modo Incidentes" : "Modo Individual"}
        </button>
      </div>

      {/* TABELA */}
      <div className="overflow-x-auto rounded-xl border border-[#30363d] bg-[#0d1117]">
        <table className="w-full text-left border-collapse min-w-[1100px]">
          <thead>
            <tr className="border-b border-[#30363d] text-slate-500 text-[10px] uppercase font-black bg-[#161b22]">
              <th className="px-6 py-4">Evento / Identificação</th>
              <th className="px-6 py-4 text-center">Data/Hora</th>
              <th className="px-6 py-4 text-center">Velocidade/G</th>
              <th className="px-6 py-4 text-center">Inclinação/Bat</th>
              <th className="px-6 py-4">Localização</th>
              <th className="px-6 py-4 text-right">Laudo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#21262d]">
            {dadosExibidos.map((log, index) => {
              const { data, hora } = formatarDataPericial(log.dataHora);
              const gVal = parseFloat(log.gForce);

              return (
                <tr key={index} className="hover:bg-blue-500/[0.03] transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <AlertTriangle size={14} className={log.isConsolidado ? "text-emerald-500" : "text-red-600"} />
                        <span className={`font-black text-xs uppercase ${log.isConsolidado ? 'text-emerald-500' : 'text-red-600'}`}>
                          {log.isConsolidado ? `CONSOLIDADO (${log.qtd} LOGS)` : log.tipoEvento}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-blue-500 font-bold tracking-tighter">
                        {log.uuid}
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-4 text-center font-mono">
                    <div className="text-xs text-slate-300 font-bold">{data}</div>
                    <div className="text-[10px] text-blue-500">{hora}</div>
                  </td>

                  <td className="px-6 py-4 text-center">
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-black text-slate-200">{log.velocidade} KM/H</span>
                      <span className={`text-[9px] font-bold mt-1 px-1.5 rounded ${gVal > 2 ? 'bg-red-500/20 text-red-500' : 'bg-slate-800 text-slate-400'}`}>
                        {gVal.toFixed(3)} G
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-4 text-center">
                    <div className="flex flex-col items-center text-[10px] font-bold space-y-1">
                      <span className="text-slate-300 flex items-center gap-1">
                        <Activity size={10} className="text-blue-500" /> {log.incX}°
                      </span>
                      <span className={`${log.bateria < 11 ? 'text-red-500' : 'text-emerald-500'} flex items-center gap-1`}>
                        <Battery size={10} /> {log.bateria}V
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-start gap-2 max-w-[250px]">
                      <MapPin size={12} className="text-blue-500 shrink-0 mt-0.5" />
                      <span className="text-[9px] text-slate-400 uppercase leading-tight">
                        {log.endereco}
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => log.isConsolidado ? onGerarLaudo(log.logsInternos, 'CONSOLIDADO') : onGerarLaudo(log, 'INDIVIDUAL')}
                      className={`p-2.5 rounded-lg transition-all ${log.isConsolidado ? 'bg-emerald-600 text-white' : 'bg-[#30363d] hover:bg-blue-600 text-white'}`}
                    >
                      {log.isConsolidado ? <Layers size={16} /> : <FileText size={16} />}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TabelaAlarmes;

/**
 * --- O QUE ESTE CÓDIGO FAZ (RESUMO) ---
 * 1. CAMADA DE NORMALIZAÇÃO: Adicionada a função 'normalizarLog' que mapeia chaves do banco (G_FORCE, NIVEL_BATERIA, etc) para nomes amigáveis no JavaScript, evitando o erro de "dados desaparecendo".
 * 2. ESTILIZAÇÃO FORENSE: UUID em Azul, Tipo de Evento em Vermelho Vibrante e background dark profissional.
 * 3. SUPORTE A SQL REAL: O código agora está preparado para os nomes exatos de colunas que você forneceu no seu SELECT.
 * 4. MODO DUAL: Mantém a alternância entre a lista completa de logs e o modo de incidentes agrupados em 10 minutos.
 */