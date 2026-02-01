import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StatusDoughnut from '../../components/charts/StatusDoughnut';
import EventsBar from '../../components/charts/EventsBar';
import FleetMap from '../../components/charts/FleetMap';
import { Activity, ShieldAlert, LayoutGrid, ArrowRight } from 'lucide-react';
import api from '../../services/api';

const DashHome = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [stats, setStats] = useState({ 
    emergencia: 0, 
    acidente: 0, 
    patrulha: 0, 
    abordagem: 0, 
    manutencao: 0,
    analise: 0 
  });

const fetchData = async () => {
  try {
    const resPainel = await api.get('/viaturas/painel');
    let listaFormatada = [];

    if (resPainel.data && Array.isArray(resPainel.data)) {
      listaFormatada = resPainel.data.map(vtr => {
        // Normalização agressiva para evitar falhas de comparação
        const statusStr = vtr.statusOperacional ? vtr.statusOperacional.toUpperCase().trim() : 'OFF';
        const sirene = vtr.sireneStatus ? vtr.sireneStatus.toUpperCase().trim() : 'OFF';
        
        let corMapa = '#94a3b8'; // PADRÃO: CINZA (OFF)

        if (statusStr !== 'OFF') {
          // 1. PRIORIDADE CRÍTICA: ACIDENTE / BLOQUEIO
          if (vtr.bloqueada || statusStr.includes('ACIDENTE') || statusStr.includes('TOMBAMENTO')) {
            corMapa = '#FF0000'; // Vermelho
          } 
          // 2. PRIORIDADE OPERACIONAL: SIRENE / OCORRÊNCIA (O ROXO)
          // Aqui checamos se qualquer campo contém a palavra chave da ocorrência
          else if (
            sirene === 'EMERGENCIA' || 
            statusStr.includes('OCORRENCIA') || 
            statusStr.includes('EMERGENCIA')
          ) {
            corMapa = '#A020F0'; // Roxo
          }
          // 3. PRIORIDADE DE EMPENHO: ABORDAGEM
          else if (sirene === 'ABORDAGEM' || statusStr.includes('ABORDAGEM')) {
            corMapa = '#FF8C00'; // Laranja
          }
          // 4. PRIORIDADE TÉCNICA: PERÍCIA / MANUTENÇÃO
          else if (
            statusStr.includes('ANALIS') || 
            statusStr.includes('MANUTENCAO') || 
            statusStr.includes('LIBERADO') ||
            vtr.alertaAdicional?.includes('LIBERADO')
          ) {
            corMapa = '#FFFF00'; // Amarelo
          }
          // 5. STATUS PADRÃO: PATRULHAMENTO
          else {
            corMapa = '#22c55e'; // Verde
          }
        }

        return {
          ...vtr,
          id: vtr.id,
          lat: vtr.latitude,
          lng: vtr.longitude,
          status: statusStr,
          corStatus: corMapa, 
          color: corMapa,    
          bateria: vtr.nivelBateria || 0,
          velocidade: vtr.velocidade || 0,
          forcaG: vtr.forcaG || 0,
          inclinacao: vtr.incX || 0
        };
      });
      setVehicles(listaFormatada);
    }

    const resStats = await api.get('/viaturas/stats');
    if (resStats.data) {
      setStats({
        ...resStats.data,
        // Sincroniza os contadores do gráfico de barras com a nova lógica
        emergencia: listaFormatada.filter(v => v.corStatus === '#A020F0').length,
        acidente: listaFormatada.filter(v => v.status === 'ACIDENTE' || v.status === 'TOMBAMENTO').length,
        analise: listaFormatada.filter(v => v.status.includes('ANALIS')).length,
        manutencao: listaFormatada.filter(v => v.status === 'MANUTENCAO').length 
      });
    }
  } catch (error) {
    console.error("ERRO_DASHBOARD_SYNC:", error);
  }
};

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  // 📊 Ajuste das métricas: Conectadas = Qualquer uma que não seja OFF ou ACIDENTE
  const vtrAtivas = vehicles.filter(v => 
    v.status !== 'OFF' && v.status !== 'ACIDENTE'
  ).length;

  const vtrInativas = vehicles.filter(v => 
    v.status === 'OFF' || v.status === 'ACIDENTE'
  ).length;

  return (
    <div className="flex flex-col gap-6 h-screen overflow-y-auto p-4 md:p-6 bg-[#1a1b1e]">

      {/* HEADER TÉCNICO */}
      <div className="flex flex-col md:flex-row items-center justify-between bg-[#2b2d30] p-3 rounded-lg border border-[#323232] gap-4 shrink-0 shadow-lg">
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
          <div className="flex items-center gap-2 text-blue-500 font-mono text-[10px] md:text-xs">
            <Activity size={16} /> MONITOR_STATUS: <span className="text-green-500">ACTIVE</span>
          </div>
          <div className="hidden md:block h-4 w-[1px] bg-[#323232]"></div>
          <div className="flex items-center gap-2 text-slate-500 font-mono text-[10px] md:text-xs">
            <ShieldAlert size={16} /> OPERATIONAL_RULES: <span className="text-slate-300">INTEGRITY_CHECK_OK</span>
          </div>
        </div>

        <button
          onClick={() => navigate('/painel')}
          className="w-full md:w-auto flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold py-2 px-4 rounded transition-all uppercase tracking-widest group"
        >
          <LayoutGrid size={14} />
          Painel de Cards
          <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* GRÁFICOS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 shrink-0">
        <div className="bg-[#2b2d30] p-4 rounded-lg border border-[#323232] flex flex-col items-center h-64 shadow-md">
          <span className="text-[9px] font-mono text-slate-500 mb-2 uppercase tracking-widest text-center">
            Disponibilidade_Frota
          </span>
          <StatusDoughnut
            labels={['OPERACIONAIS', 'BLOQUEIO/OFFLINE']}
            dataPoints={[vtrAtivas, vtrInativas]}
            colors={['#00d2ff', '#334155']} 
          />
        </div>
        <div className="bg-[#2b2d30] p-4 rounded-lg border border-[#323232] flex flex-col items-center h-64 shadow-md">
          <span className="text-[9px] font-mono text-slate-500 mb-2 uppercase tracking-widest text-center">Eventos_Registrados</span>
          <EventsBar
            labels={['Emergência', 'Acidente', 'Patrulha', 'Abordagem', 'Manutenção', 'Análise']}
            dataPoints={[
              stats.emergencia,
              stats.acidente,
              stats.patrulha,
              stats.abordagem,
              stats.manutencao,
              stats.analise
            ]}
            colors={['#A020F0', '#FF0000', '#00FF00', '#FF8C00', '#FFFF00', '#EAB308']} 
          />
        </div>
      </div>

      {/* MAPA */}
      <div className="flex-1 min-h-[450px] md:min-h-[550px] bg-[#2b2d30] rounded-lg border border-[#323232] overflow-hidden relative shadow-2xl mb-6">
        <div className="absolute top-4 left-4 z-[1000] bg-[#1e1f22]/90 backdrop-blur-md p-2 border border-[#323232] rounded text-[9px] font-mono text-slate-400">
          SISTEMA_GPS: <span className="text-blue-400">SYNC_OK</span>
        </div>
        <FleetMap vehicles={vehicles} />
      </div>
    </div>
  );
};

export default DashHome;

// --- RESUMO DO FUNCIONAMENTO DA CLASSE (O QUE ELA FAZ) ---
/**
 * 1. SINCRONIA DE CORES PERICIAIS: O ajuste principal garante que o status de Emergência/Sirene assuma a cor Roxa (#A020F0), alinhando o visual do Dash com os alertas sonoros do hardware.
 * 2. CORREÇÃO DA MÉTRICA DE DISPONIBILIDADE: A contagem de "vtrAtivas" foi flexibilizada para não zerar quando a viatura muda de status (como entrar em ocorrência), mantendo o gráfico de Doughnut estável.
 * 3. HIERARQUIA DE PRIORIDADES: Implementou um sistema de IFs encadeados onde o "Acidente" sempre tem prioridade sobre a "Sirene", garantindo que um capotamento nunca seja mascarado por uma sirene ligada.
 * 4. MAPEAMENTO DE DADOS ROBUSTO: Normaliza os dados vindos da API (trim e uppercase), prevenindo erros de tipagem entre o banco de dados Java e o estado do React.
 * 5. LAYOUT RESPONSIVO: Mantém a estrutura de scroll inteligente e min-height para o mapa, assegurando que a central de monitoramento seja funcional em tablets ou desktops.
 */