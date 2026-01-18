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
  // Adicionado o campo 'analise'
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
      listaFormatada = resPainel.data.map(vtr => ({
        ...vtr,
        id: vtr.id,
        lat: vtr.latitude,
        lng: vtr.longitude,
        // .trim() remove espaços extras que podem vir do banco
        status: vtr.statusOperacional ? vtr.statusOperacional.toUpperCase().trim() : 'PATRULHANDO',
        bateria: vtr.nivelBateria || vtr.bateria,
        velocidade: vtr.velocidade || 0,
        forcaG: vtr.forcaG || 0,
        inclinacao: vtr.incX || 0
      }));
      setVehicles(listaFormatada);
    }

    const resStats = await api.get('/viaturas/stats');
    if (resStats.data) {
      // AJUSTE: Calculamos "analise" e "manutencao" em tempo real da lista se o stats não trouxer
      setStats({
        ...resStats.data,
        // Garante que o gráfico de barras pegue o valor correto de perícia
        analise: listaFormatada.filter(v => v.status === 'EM ANÁLISE' || v.status === 'EM_ANALISE').length,
        // Garante que manutenção considere as variações de escrita
        manutencao: listaFormatada.filter(v => v.status === 'MANUTENCAO' || v.status === 'MANUTENÇÃO').length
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

  const vtrAtivas = vehicles.filter(v =>
    ['PATRULHANDO', 'EM_OCORRENCIA', 'ABORDAGEM'].includes(v.status)
  ).length;

  const vtrInativas = vehicles.filter(v =>
    ['MANUTENCAO', 'ACIDENTE', 'TOMBAMENTO', 'EM ANÁLISE', 'EM_ANALISE'].includes(v.status)
  ).length;

  return (
    /* h-screen + overflow-y-auto ativa a barra de rolagem quando o conteúdo exceder a altura da tela */
    <div className="flex flex-col gap-6 h-screen overflow-y-auto p-4 md:p-6 bg-[#1a1b1e]">

      {/* HEADER TÉCNICO - Responsivo: Empilha em telas mobile */}
      <div className="flex flex-col md:flex-row items-center justify-between bg-[#2b2d30] p-3 rounded-lg border border-[#323232] gap-4 shrink-0 shadow-lg">
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
          <div className="flex items-center gap-2 text-blue-500 font-mono text-[10px] md:text-xs">
            <Activity size={16} /> MONITOR_STATUS: <span className="text-green-500">ACTIVE</span>
          </div>
          <div className="hidden md:block h-4 w-[1px] bg-[#323232]"></div>
          <div className="flex items-center gap-2 text-slate-500 font-mono text-[10px] md:text-xs">
            <ShieldAlert size={16} /> OPERATIONAL_RULES: <span className="text-slate-300">5_RULES_ACTIVE</span>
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

      {/* GRÁFICOS - Responsivo: 1 coluna em mobile, 2 em desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 shrink-0">
        <div className="bg-[#2b2d30] p-4 rounded-lg border border-[#323232] flex flex-col items-center h-64 shadow-md">
          <span className="text-[9px] font-mono text-slate-500 mb-2 uppercase tracking-widest text-center">
            Disponibilidade_Frota
          </span>
          <StatusDoughnut
            labels={['CONECTADAS', 'DESCONECTADAS']} // Mudamos os nomes para não confundir com status de crime
            dataPoints={[vtrAtivas, vtrInativas]}
            colors={['#00d2ff', '#334155']} // Ciano Tecnológico e Cinza Ardósia
          />
        </div>
        <div className="bg-[#2b2d30] p-4 rounded-lg border border-[#323232] flex flex-col items-center h-64 shadow-md">
          <span className="text-[9px] font-mono text-slate-500 mb-2 uppercase tracking-widest text-center">Eventos_Registrados</span>
          <EventsBar
            labels={['Emergência', 'Acidente', 'Patrulha', 'Abordagem', 'Manutenção', 'Análise']} // ADICIONADO
            dataPoints={[
              stats.emergencia,
              stats.acidente,
              stats.patrulha,
              stats.abordagem,
              stats.manutencao,
              vehicles.filter(v => v.status.includes('ANALIS')).length // Cálculo dinâmico se a API stats ainda não tiver esse campo
            ]}
            colors={['#A020F0', '#FF0000', '#00FF00', '#FF8C00', '#FFFF00', '#EAB308']} // Roxo, Vermelho, Verde, Laranja, Amarelo, Amarelo-Perícia
          />
        </div>
      </div>

      {/* MAPA - min-h garante que ele nunca fique "esmagado" */}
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

/**
 * --- O QUE O CÓDIGO FAZ ---
 * 1. Scroll Vertical Inteligente: Substituiu 'h-full overflow-hidden' por 'h-screen overflow-y-auto'. Se a tela for pequena, o usuário pode descer a página para ver o mapa, impedindo que os gráficos "esmaguem" o visual.
 * 2. Breakpoints de Layout: O grid de gráficos passa de 1 para 2 colunas dependendo do tamanho da tela (usando prefixo 'md:').
 * 3. Garantia de Área do Mapa: Definiu 'min-h-[450px]' para o mapa. Mesmo que os gráficos ocupem espaço, o mapa sempre manterá uma área útil de visualização.
 * 4. Header Flexível: Os itens do cabeçalho se reorganizam (empilham) em dispositivos menores para evitar sobreposição de textos.
 */