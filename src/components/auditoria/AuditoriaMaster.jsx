import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api'; 
import PericiaCard from '../../components/auditoria/PericiaCard';
import TimelineCustodia from '../../components/auditoria/TimelineCustodia';
import TabelaAuditoria from '../../components/auditoria/TabelaAuditoria';
import { FileText, Map as MapIcon, ShieldAlert, LayoutDashboard } from 'lucide-react';

const AuditoriaMaster = () => {
  const [logs, setLogs] = useState([]);
  const [selectedUuid, setSelectedUuid] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const carregarDados = async () => {
      try {
        setLoading(true);
        const response = await api.get('/auditoria/fluxo-completo');
        setLogs(response.data);
        
        if (response.data.length > 0) {
          setSelectedUuid(response.data[0].uuid);
        }
      } catch (error) {
        console.error("Falha na carga pericial:", error);
      } finally {
        setLoading(false);
      }
    };
    carregarDados();
  }, []);

  // 🛡️ FILTRO REFINADO COM LIMPEZA DE DUPLICADAS
  // Usamos useMemo para performance e um Map para garantir UUIDs únicos
  const eventosDoIncidente = useMemo(() => {
    const registroSelecionado = logs.find(log => log.uuid === selectedUuid);
    if (!registroSelecionado) return [];

    // 1. Localiza todos os logs que pertencem ao mesmo "caso" (mesma origem ou auto-referência)
    const relacionados = logs.filter(l => {
      const isMesmoUuid = l.uuid === selectedUuid;
      const isFilhoDoSelecionado = l.uuidEventoOrigem === selectedUuid;
      const isPaiDoSelecionado = registroSelecionado.uuidEventoOrigem && l.uuid === registroSelecionado.uuidEventoOrigem;
      const isIrmaoDoSelecionado = registroSelecionado.uuidEventoOrigem && l.uuidEventoOrigem === registroSelecionado.uuidEventoOrigem;
      
      return isMesmoUuid || isFilhoDoSelecionado || isPaiDoSelecionado || isIrmaoDoSelecionado;
    });

    // 2. Remove duplicatas técnicas usando Map (chave: uuid, valor: objeto)
    // Isso resolve o erro "Encountered two children with the same key"
    const uniqueMap = new Map();
    relacionados.forEach(item => uniqueMap.set(item.uuid, item));

    // 3. Retorna array ordenado cronologicamente
    return Array.from(uniqueMap.values()).sort((a, b) => 
      new Date(a.dataOcorrencia) - new Date(b.dataOcorrencia)
    );
  }, [logs, selectedUuid]);

  // Define o dado técnico principal para o Card (Prioriza logs com Força G)
  const dadoTecnico = useMemo(() => {
    return eventosDoIncidente.find(e => Number(e.forcaG) > 0) || eventosDoIncidente[0];
  }, [eventosDoIncidente]);

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-black">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-blue-500"></div>
        <p className="text-blue-500 font-mono text-[10px] animate-pulse">SINCRONIZANDO BASE PERICIAL...</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1600px] mx-auto p-6 space-y-8 animate-in fade-in duration-700">
      <header className="flex justify-between items-end border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <LayoutDashboard className="text-blue-500" size={24} />
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase">Central de Perícia</h1>
          </div>
          <p className="text-slate-500 font-mono text-[10px] uppercase tracking-[0.4em]">Digital Forensics & Tactical Audit // v2.0</p>
        </div>
        <div className="text-right">
          <p className="text-slate-500 text-[10px] uppercase font-black tracking-widest mb-1">Protocolo Ativo</p>
          <p className="text-blue-500 font-mono text-lg bg-blue-500/5 px-4 py-1 rounded-lg border border-blue-500/20">
            {selectedUuid?.substring(0, 18) || '---'}...
          </p>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-8">
        {/* TABELA DE LOGS */}
        <div className="col-span-12 xl:col-span-4 bg-slate-900/40 rounded-3xl border border-slate-800 overflow-hidden flex flex-col h-[800px]">
          <TabelaAuditoria 
            logs={logs} 
            onSelect={setSelectedUuid} 
            activeUuid={selectedUuid} 
          />
        </div>

        {/* DETALHAMENTO */}
        <div className="col-span-12 xl:col-span-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="md:col-span-2">
              {dadoTecnico ? (
                <PericiaCard data={dadoTecnico} />
              ) : (
                <div className="bg-slate-900/50 rounded-3xl p-12 border border-dashed border-slate-800 text-center">
                  <ShieldAlert className="mx-auto text-slate-800 mb-4" size={48} />
                  <p className="text-slate-600 font-mono text-xs uppercase">Aguardando telemetria...</p>
                </div>
              )}
            </div>

            {/* GPS DATA */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 h-80 flex flex-col relative overflow-hidden">
               <MapIcon className="text-blue-500 mb-4" size={20} />
               <div className="flex-1 flex flex-col items-center justify-center z-10">
                 <p className="text-slate-500 font-black text-[10px] uppercase tracking-widest mb-2">Coordenadas do Sinistro</p>
                 <p className="text-white font-mono text-xl">
                   {dadoTecnico?.latitude || '0.000'} <span className="text-slate-700">|</span> {dadoTecnico?.longitude || '0.000'}
                 </p>
                 <div className="mt-4 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-500 text-[9px] font-bold uppercase tracking-tighter">
                   GPS_LOCK: OK // {dadoTecnico?.vtrPrefixo}
                 </div>
               </div>
               <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px]"></div>
            </div>

            {/* TIMELINE DE CUSTÓDIA */}
            <div className="bg-slate-950/80 p-6 rounded-3xl border border-slate-800 h-80 overflow-y-auto custom-scrollbar">
              <h3 className="text-white font-black text-[10px] mb-6 flex items-center gap-2 uppercase tracking-widest border-b border-slate-800 pb-4">
                <FileText size={14} className="text-blue-500" /> Cadeia de Custódia Digital
              </h3>
              <TimelineCustodia eventos={eventosDoIncidente} />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default AuditoriaMaster;