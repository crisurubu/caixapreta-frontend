import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Activity, Zap, Shield, AlertTriangle, Radio, Loader2, Navigation, Bell, Gauge, Siren } from 'lucide-react';
import MapaCard from '../../components/MapaCard';
import GraficoAcel from '../../components/GraficoAcel';

const MonitoramentoPainel = () => {
  const navigate = useNavigate();
  const [filtroAtivo, setFiltroAtivo] = useState('CRITICOS');
  const [viaturas, setViaturas] = useState([]);
  const [loading, setLoading] = useState(true);

  const CORES_SIRENE = {
    'PATRULHA': 'bg-emerald-500 border-emerald-600 text-white',
    'ABORDAGEM': 'bg-orange-500 border-orange-600 text-white',
    'EMERGENCIA': 'bg-red-600 border-red-700 text-white',
    'OFF': 'bg-white/80 text-slate-400 border-slate-200'
  };

  const fetchTelemetria = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/viaturas/painel');
      const dadosBrutos = Array.isArray(response.data) ? response.data : [];

      setViaturas(prevViaturas => {
        return dadosBrutos.map(vtr => {
          const vtrAntiga = prevViaturas.find(p => p.id === vtr.id);
          const novoHistorico = vtrAntiga?.historicoAcel || Array(15).fill({ g: 0 });
          const historicoAtualizado = [...novoHistorico.slice(1), { g: vtr.forcaG || 0 }];
          const modoSirene = vtr.statusSirene?.toUpperCase() || 'OFF';
          const isSireneAtiva = modoSirene !== 'OFF';
          const status = vtr.statusOperacional?.toUpperCase() || 'PATRULHANDO';
          const alertaBruto = vtr.alertaAdicional || "";

          let cor = '#22c55e'; // Verde padrão

          if (status === 'ACIDENTE' || status === 'TOMBAMENTO') {
            cor = '#ef4444'; // Vermelho
          } else if (status === 'EM_OCORRENCIA' || status === 'EMERGENCIA') {
            cor = '#a855f7'; // Roxo
          } else if (status === 'ABORDAGEM') {
            cor = '#f97316'; // Laranja
          } else if (status === 'EM ANÁLISE' || status === 'EM_ANALISE' || status === 'MANUTENCAO' || status === 'MANUTENÇÃO') {
            cor = '#eab308'; // AMARELO (Sincronizado com os outros componentes)
          }
          return {
            ...vtr,
            alertaAdicional: alertaBruto,
            temAltaVelocidade: alertaBruto.includes('VELOCIDADE'),
            temBateriaBaixa: alertaBruto.includes('BATERIA'),
            sireneModo: modoSirene,
            sireneLigada: isSireneAtiva,
            statusExibicao: status,
            corStatus: cor,
            prefixoExibicao: vtr.prefixo || `VTR-${vtr.id}`,
            historicoAcel: historicoAtualizado,
            kmDiario: vtr.kmDiario || 0,
            odometroTotal: vtr.odometroTotal || 0,
            enderecoExibicao: vtr.endereco || "Localizando..."
          };
        });
      });
    } catch (err) {
      console.error("Erro na conexão");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTelemetria();
    const interval = setInterval(fetchTelemetria, 3000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-[#0a0c10] flex items-center justify-center font-mono text-blue-500">
      <Loader2 className="animate-spin" size={40} />
    </div>
  );

  const viaturasFiltradas = viaturas.filter(vtr => {
    const status = vtr.statusExibicao;
    const alerta = vtr.alertaAdicional || "";

    // 1. DEFINIÇÃO DE EMERGÊNCIA (Vermelho/Roxo)
    const isEmergencia =
      status === 'ACIDENTE' ||
      status === 'TOMBAMENTO' ||
      status === 'EMERGENCIA' ||
      status === 'EM_OCORRENCIA' ||
      alerta.includes('VELOCIDADE');

    // 2. DEFINIÇÃO DE PERÍCIA/MANUTENÇÃO (Amarelo)
    const isManutencao =
      status === 'EM ANÁLISE' ||
      status === 'EM_ANALISE' ||
      status === 'MANUTENCAO' ||
      status === 'MANUTENÇÃO';

    // LÓGICA DE RETORNO DO FILTRO
    if (filtroAtivo === 'CRITICOS') return isEmergencia;
    if (filtroAtivo === 'ANALISE') return isManutencao; // Novo filtro que criamos no botão
    if (filtroAtivo === 'NORMAL') return status === 'PATRULHANDO' && !isEmergencia && !isManutencao;

    return true; // Caso 'TODAS'
  });

  return (
    <div className="min-h-screen bg-[#0a0c10] p-6 font-mono text-slate-300">
      <header className="mb-8 border-b border-slate-800 pb-4 flex justify-between items-end text-white">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tighter italic">BlackBox <span className="text-blue-500">Fleet</span></h1>
          <p className="text-slate-500 text-[10px] tracking-widest uppercase font-bold">Monitoramento de Alta Precisão</p>
        </div>
        <span className="text-green-500 text-[10px] font-bold animate-pulse tracking-tighter">● LINK_SATELLITE_ACTIVE</span>
      </header>

      <div className="flex gap-2 mb-6">
        {/* FILTRO: CRÍTICOS (ACIDENTE, TOMBAMENTO, VELOCIDADE) */}
        <button
          onClick={() => setFiltroAtivo('CRITICOS')}
          className={`px-4 py-2 rounded-lg text-[10px] font-black transition-all ${filtroAtivo === 'CRITICOS' ? 'bg-red-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400'}`}
        >
          🚨 OCORRÊNCIAS ({viaturas.filter(v => ['ACIDENTE', 'TOMBAMENTO'].includes(v.statusExibicao) || v.alertaAdicional?.includes('VELOCIDADE')).length})
        </button>

        {/* FILTRO: PERÍCIA / MANUTENÇÃO (AMARELO) */}
        <button
          onClick={() => setFiltroAtivo('ANALISE')}
          className={`px-4 py-2 rounded-lg text-[10px] font-black transition-all ${filtroAtivo === 'ANALISE' ? 'bg-yellow-500 text-slate-900 shadow-lg' : 'bg-slate-800 text-slate-400'}`}
        >
          🔍 PERÍCIA / MANUT. ({viaturas.filter(v => ['EM ANÁLISE', 'EM_ANALISE', 'MANUTENCAO', 'MANUTENÇÃO'].includes(v.statusExibicao)).length})
        </button>

        {/* FILTRO: PATRULHAMENTO (VERDE) */}
        <button
          onClick={() => setFiltroAtivo('NORMAL')}
          className={`px-4 py-2 rounded-lg text-[10px] font-black transition-all ${filtroAtivo === 'NORMAL' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}
        >
          🛡️ PATRULHAMENTO ({viaturas.filter(v => v.statusExibicao === 'PATRULHANDO' && !v.alertaAdicional?.includes('VELOCIDADE')).length})
        </button>

        {/* FILTRO: TODAS */}
        <button
          onClick={() => setFiltroAtivo('TODAS')}
          className={`px-4 py-2 rounded-lg text-[10px] font-black transition-all ${filtroAtivo === 'TODAS' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'}`}
        >
          🌐 TODAS ({viaturas.length})
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* CORREÇÃO AQUI: Mudamos de viaturas.map para viaturasFiltradas.map */}
        {viaturasFiltradas.map((vtr) => {
          const isCritico = vtr.statusExibicao === 'ACIDENTE' || vtr.statusExibicao === 'TOMBAMENTO' || Math.abs(vtr.incX) > 60;
          const classeSirene = CORES_SIRENE[vtr.sireneModo] || CORES_SIRENE['OFF'];

          return (
            <div
              key={vtr.id}
              /* CORREÇÃO AQUI: Adicionado evento de clique e cursor */
              onClick={() => navigate(`/vtr/${vtr.id}`)}
              className={`bg-white shadow-2xl rounded-2xl overflow-hidden border-t-8 flex flex-col transition-all duration-300 cursor-pointer hover:scale-[1.01] ${isCritico ? 'ring-4 ring-red-500/30' : ''}`}
              style={{ borderTopColor: vtr.corStatus }}
            >
              <div className="h-44 w-full relative">
                <MapaCard latitude={vtr.latitude} longitude={vtr.longitude} corStatus={vtr.corStatus} inclinacao={vtr.incX} />
                <div className="absolute top-3 right-3 z-[500] flex flex-col gap-2 items-end">
                  <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase shadow-sm ${isCritico ? 'bg-red-600 text-white' : 'bg-white/90'}`}
                    style={!isCritico ? { color: vtr.corStatus, border: `1px solid ${vtr.corStatus}44` } : {}}>
                    {vtr.statusExibicao}
                  </div>
                  <div className={`px-2 py-0.5 rounded text-[8px] font-black border transition-colors duration-500 ${vtr.sireneLigada ? 'animate-pulse' : ''} ${classeSirene}`}>
                    SIRENE: {vtr.sireneModo}
                  </div>
                </div>
              </div>

              <div className="p-5 flex flex-col gap-4 text-slate-800">
                <div className="flex flex-col">
                  <h3 className="text-xl font-black uppercase tracking-tighter leading-none">{vtr.prefixoExibicao}</h3>
                  <div className="text-[10px] text-slate-500 font-bold flex items-center gap-1 mt-2">
                    <Navigation size={12} className="text-blue-500 flex-shrink-0" />
                    <span className="truncate">{vtr.enderecoExibicao}</span>
                  </div>
                </div>

                <div className="flex flex-col bg-slate-50 rounded-xl border border-slate-100 overflow-hidden">
                  <div className={`py-3 text-center border-b border-slate-200/60 transition-all duration-500 ${vtr.alertaAdicional?.includes('VELOCIDADE') ? 'bg-red-600' : ''}`}>
                    <p className={`text-[8px] font-bold uppercase ${vtr.alertaAdicional?.includes('VELOCIDADE') ? 'text-white' : 'text-slate-400'}`}>Velocidade</p>
                    <div className="flex items-baseline justify-center gap-1 mt-1">
                      <p className={`text-3xl font-black ${vtr.alertaAdicional?.includes('VELOCIDADE') ? 'text-white animate-pulse' : 'text-slate-800'}`}>{vtr.velocidade || 0}</p>
                      <p className={`text-[10px] font-bold uppercase italic ${vtr.alertaAdicional?.includes('VELOCIDADE') ? 'text-white/80' : 'text-slate-400'}`}>Km/h</p>
                    </div>
                  </div>
                  <div className="w-full h-20"><GraficoAcel data={vtr.historicoAcel} corStatus={vtr.corStatus} /></div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Inclinação', val: `${vtr.incX?.toFixed(1)}°`, icon: <Shield size={14} />, crit: Math.abs(vtr.incX) > 45 },
                    { label: 'Km Hoje', val: `${(vtr.kmDiario || 0).toFixed(2)} KM`, icon: <Navigation size={14} />, customColor: 'text-blue-600' },
                    { label: 'G-Force', val: vtr.forcaG?.toFixed(2), icon: <Activity size={14} /> },
                    { label: 'Bateria', val: `${vtr.nivelBateria || 0}V`, icon: <Zap size={14} />, crit: (vtr.nivelBateria < 12) || (vtr.alertaAdicional?.includes('BATERIA')) },
                    { label: 'Sirene', val: vtr.sireneModo, icon: <Bell size={14} />, customColor: vtr.sireneModo === 'PATRULHA' ? 'text-emerald-600' : vtr.sireneModo === 'ABORDAGEM' ? 'text-orange-500' : vtr.sireneModo === 'EMERGENCIA' ? 'text-red-600' : 'text-slate-800' },
                    { label: 'Manutenção', val: `${(vtr.odometroTotal || 0).toFixed(0)} KM`, icon: <Gauge size={14} />, customColor: 'text-slate-600' }
                  ].map((item, i) => (
                    <div key={i} className="flex flex-col items-center p-2 bg-slate-50 rounded-lg border border-slate-100 shadow-sm">
                      <span className="text-slate-400 mb-1">{item.icon}</span>
                      <p className="text-[7px] font-bold text-slate-400 uppercase leading-none">{item.label}</p>
                      <p className={`text-[9px] font-black mt-1 truncate w-full text-center ${item.customColor || (item.crit ? 'text-red-500' : 'text-slate-800')}`}>{item.val}</p>
                    </div>
                  ))}
                </div>

                {isCritico && (
                  <div className="bg-red-600 text-white text-[10px] font-black p-2 rounded flex items-center justify-center gap-2 animate-bounce uppercase">
                    <AlertTriangle size={14} /> Sinistro Detectado: {vtr.statusExibicao}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MonitoramentoPainel;

/**
 * --- O QUE ESTE CÓDIGO FAZ (RESUMO) ---
 * 1. ATIVAÇÃO DE FILTRO: Corrige o mapeamento para utilizar a variável 'viaturasFiltradas', permitindo que os botões de filtro no topo funcionem de verdade.
 * 2. INTERATIVIDADE DO CARD: Adiciona 'onClick' e 'cursor-pointer' em cada card de viatura, vinculando a navegação à rota de detalhes (Caixa-Preta).
 * 3. INTEGRIDADE DE REGRAS: Preserva 100% da lógica original de telemetria (Bateria, Sirene Multi-cor, Inclinação e Histórico de Aceleração) sem remover nenhuma validação pré-existente.
 */