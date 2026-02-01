import React, { useState, useEffect, useMemo, useCallback } from 'react';
import api from '../../services/api'; 
import { Download, RefreshCcw, ShieldAlert, Lock } from 'lucide-react';
import { buscarSessaoIncidente } from '../../services/api'; 
import TabelaAuditoria from '../../components/auditoria/TabelaAuditoria';
import PericiaCard from '../../components/auditoria/PericiaCard';
import TimelineCustodia from '../../components/auditoria/TimelineCustodia';
// ✅ IMPORTANDO O SERVIÇO DE HISTÓRICO ESPECÍFICO
import { gerarLaudoAuditoria } from "../../services/ReportAuditoriaService";

const Auditoria = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedUuid, setSelectedUuid] = useState(null);
  const [telemetriaPericial, setTelemetriaPericial] = useState([]);

  const obterDataLocal = () => {
    const d = new Date();
    const offset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - offset).toISOString().split('T')[0];
  };

  const [dataFiltroAtiva, setDataFiltroAtiva] = useState(obterDataLocal());

  // ✅ BUSCA CENTRALIZADA
  const fetchAuditoriaPorData = useCallback(async (dataFiltro) => {
    setLoading(true);
    setDataFiltroAtiva(dataFiltro);
    setLogs([]);
    try {
      const response = await api.get(`/auditoria/fluxo-completo?data=${dataFiltro}`);
      // 🔍 DEBUG DE ORIGEM: O que veio do banco/API?
        console.log("=== DADOS BRUTOS DA API ===", response.data);
      const dadosTratados = (response.data || []).map(log => ({
        ...log,
        uuid: log.uuid || log.UUID,
        dataOcorrencia: log.DATA_OCORRENCIA || log.dataOcorrencia || log.DATA_HORA,
        prefixo: log.VTR_PREFIXO || log.prefixo || "S/V"
      }));
      setLogs(dadosTratados);
      
      // Auto-seleciona o primeiro log do novo dia
      if (dadosTratados.length > 0) {
        handleSelecaoEvento(dadosTratados[0].uuid, dadosTratados);
      } else {
        setSelectedUuid(null);
        setTelemetriaPericial([]);
      }
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAuditoriaPorData(dataFiltroAtiva);
  }, []); // Carga inicial

  const handleSelecaoEvento = async (uuid, listaLogs = logs) => {
    if (!uuid) return;
    setSelectedUuid(uuid);
    const log = listaLogs.find(l => l.uuid === uuid);
    if (!log) return;
    try {
      const dados = await buscarSessaoIncidente(log.uuidEventoOrigem || log.uuid);
      setTelemetriaPericial(dados || []);
    } catch (e) { 
      setTelemetriaPericial([]); 
    }
  };

  const incidentesRelacionados = useMemo(() => {
    if (!selectedUuid) return [];
    const alvo = logs.find(l => l.uuid === selectedUuid);
    const dna = alvo?.uuidEventoOrigem || alvo?.uuid;
    return logs.filter(l => (l.uuid === dna || l.uuidEventoOrigem === dna));
  }, [selectedUuid, logs]);

  const dadosImpacto = incidentesRelacionados[0];

  return (
    <div className="space-y-6 bg-[#0d1117] min-h-screen p-6 text-slate-300">
      <div className="bg-[#161b22] border border-white/5 rounded-[2.5rem] p-6 flex justify-between items-center shadow-2xl">
        <div className="flex items-center gap-6">
          <ShieldAlert className="text-blue-500" size={32} />
          <div>
            <h1 className="text-2xl font-black text-white uppercase italic">
              {dadosImpacto ? `Dossiê: ${dadosImpacto.prefixo}` : "Auditoria"}
            </h1>
            <span className="text-slate-500 font-mono text-[10px]">UUID: {selectedUuid || '---'}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {selectedUuid && (
            <button 
              onClick={() => gerarLaudoAuditoria(incidentesRelacionados, dadosImpacto, selectedUuid)}
              className="flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-black text-[11px] px-8 py-4 rounded-2xl transition-all shadow-lg shadow-blue-900/20"
            >
              <Download size={18} /> EXPORTAR HISTÓRICO DE VIDA
            </button>
          )}
          <button onClick={() => fetchAuditoriaPorData(dataFiltroAtiva)} className="bg-slate-800 p-4 rounded-2xl hover:bg-slate-700 transition-colors">
            <RefreshCcw size={20} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 space-y-6">
          <PericiaCard data={dadosImpacto} telemetria={telemetriaPericial} />
          <TabelaAuditoria 
            logs={logs} 
            onSelect={handleSelecaoEvento} 
            activeUuid={selectedUuid}
            filtroData={dataFiltroAtiva}
            setFiltroData={fetchAuditoriaPorData}
            loading={loading}
          />
        </div>
        <div className="col-span-4 space-y-6">
          <div className="bg-[#161b22] border border-white/5 rounded-[2.5rem] p-8">
            <h2 className="text-blue-500 font-black text-xs uppercase mb-6 flex items-center gap-3">
              <Lock size={18} /> Integridade SHA-256
            </h2>
            <TimelineCustodia eventos={incidentesRelacionados} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auditoria;