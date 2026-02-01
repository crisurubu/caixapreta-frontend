import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Activity, Zap, Shield, AlertTriangle, Radio, Loader2, Navigation, Bell, Gauge, Siren } from 'lucide-react';
import MapaCard from '../../components/MapaCard';
import GraficoAcel from '../../components/GraficoAcel';

const MonitoramentoPainel = () => {
  const navigate = useNavigate();
  const [filtroAtivo, setFiltroAtivo] = useState('TODAS');
  const [viaturas, setViaturas] = useState([]);
  const [loading, setLoading] = useState(true);

  const CORES_SIRENE = {
    'PATRULHA': 'bg-emerald-500 border-emerald-600 text-white',
    'ABORDAGEM': 'bg-orange-500 border-orange-600 text-white',
    'EMERGENCIA': 'bg-red-600 border-red-700 text-white',
    'OFF': 'bg-slate-400 border-slate-500 text-white'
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
          const status = vtr.statusOperacional?.toUpperCase() || 'OFF';
          const alertaBruto = vtr.alertaAdicional || "";

          let cor = '#94a3b8'; // CINZA PADRÃO (OFF)

          if (status !== 'OFF') {
            // 1. PRIORIDADE MÁXIMA: AMARELO (Soberania Técnica/Administrativa)
            if (['EM_ANALISE', 'MANUTENCAO', 'LIBERADO_PARA_SAIDA'].includes(status)) {
              cor = '#eab308'; // AMARELO TÁTICO
            } 
            // 2. CRÍTICOS: Vermelho (Somente Sinistros Reais conforme Back-end 2.0)
            else if (status === 'ACIDENTE' || status === 'TOMBAMENTO') {
              cor = '#ef4444';
            }
            // 3. OPERACIONAL: Vermelho/Roxo (Ocorrência ativa)
            else if (status === 'EM OCORRENCIA' || status === 'EMERGENCIA' || modoSirene === 'EMERGENCIA') {
              cor = '#a855f7';
            }
            // 4. ABORDAGEM: Laranja
            else if (status === 'ABORDAGEM' || modoSirene === 'ABORDAGEM') {
              cor = '#f97316';
            }
            // 5. PADRÃO: Verde (Patrulha)
            else {
              cor = '#22c55e';
            }
          }

          return {
            ...vtr,
            alertaAdicional: alertaBruto,
            temAltaVelocidade: alertaBruto.includes('VELOCIDADE'),
            sireneModo: modoSirene,
            sireneLigada: modoSirene !== 'OFF' && status !== 'OFF',
            statusExibicao: status,
            corStatus: cor,
            prefixoExibicao: vtr.prefixo || `VTR-${vtr.id}`,
            historicoAcel: historicoAtualizado,
            kmDiario: Number(vtr.kmDiario || vtr.kmDiarioAtual || 0),
            odometroTotal: Number(vtr.odometroTotal || vtr.odometroManutencao || 0),
            enderecoExibicao: status === 'OFF' ? "SINAL PERDIDO" : (vtr.endereco || "Localizando...")
          };
        });
      });
    } catch (err) {
      console.error("Erro na conexão com a API Caixa-Preta");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTelemetria();
    const interval = setInterval(fetchTelemetria, 3000);
    return () => clearInterval(interval);
  }, []);

  // LÓGICA DE FILTRAGEM RECALIBRADA (Focada nos 4 estados principais + Patrulha)
  const viaturasFiltradas = viaturas.filter(vtr => {
    const status = vtr.statusExibicao;
    const alerta = vtr.alertaAdicional || "";

    const isEmergencia = ['ACIDENTE', 'TOMBAMENTO', 'EM OCORRENCIA'].includes(status) || alerta.includes('VELOCIDADE');
    const isManutencao = ['EM_ANALISE', 'MANUTENCAO', 'LIBERADO_PARA_SAIDA'].includes(status);
    const isAbordagem = status === 'ABORDAGEM';
    const isPatrulha = (status === 'PATRULHANDO' || status === 'DISPONIVEL') && !isEmergencia && !isManutencao && !isAbordagem;

    if (filtroAtivo === 'CRITICOS') return isEmergencia;
    if (filtroAtivo === 'ANALISE') return isManutencao;
    if (filtroAtivo === 'ABORDAGEM') return isAbordagem;
    if (filtroAtivo === 'NORMAL') return isPatrulha;

    return true;
  });

  // CONTADORES PRECISOS (Pente fino nos filtros)
  const countCriticos = viaturas.filter(v => ['ACIDENTE', 'TOMBAMENTO', 'EM OCORRENCIA'].includes(v.statusExibicao) || (v.alertaAdicional || "").includes('VELOCIDADE')).length;
  const countAbordagem = viaturas.filter(v => v.statusExibicao === 'ABORDAGEM').length;
  const countPericia = viaturas.filter(v => ['EM_ANALISE', 'MANUTENCAO', 'LIBERADO_PARA_SAIDA'].includes(v.statusExibicao)).length;
  const countNormais = viaturas.filter(v => (v.statusExibicao === 'PATRULHANDO' || v.statusExibicao === 'DISPONIVEL') && !(v.alertaAdicional || "").includes('VELOCIDADE')).length;

  if (loading) return (
    <div className="min-h-screen bg-[#0a0c10] flex items-center justify-center font-mono text-blue-500">
      <Loader2 className="animate-spin" size={40} />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0c10] p-6 font-mono text-slate-300">
      <header className="mb-8 border-b border-slate-800 pb-4 flex justify-between items-end text-white">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tighter italic">BlackBox <span className="text-blue-500">Fleet</span></h1>
          <p className="text-slate-500 text-[10px] tracking-widest uppercase font-bold">Monitoramento em Tempo Real</p>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-green-500 text-[10px] font-bold animate-pulse tracking-tighter">● SYSTEM_ONLINE</span>
          <span className="text-slate-600 text-[9px] uppercase">Frota: {viaturas.length} unidades</span>
        </div>
      </header>

      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setFiltroAtivo('CRITICOS')} className={`px-4 py-2 rounded-lg text-[10px] font-black transition-all ${filtroAtivo === 'CRITICOS' ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
          🚨 CRÍTICOS ({countCriticos})
        </button>

        <button onClick={() => setFiltroAtivo('ABORDAGEM')} className={`px-4 py-2 rounded-lg text-[10px] font-black transition-all ${filtroAtivo === 'ABORDAGEM' ? 'bg-orange-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
          ⚠️ ABORDAGEM ({countAbordagem})
        </button>

        <button onClick={() => setFiltroAtivo('ANALISE')} className={`px-4 py-2 rounded-lg text-[10px] font-black transition-all ${filtroAtivo === 'ANALISE' ? 'bg-yellow-500 text-slate-900' : 'bg-slate-800 text-slate-400'}`}>
          🔍 PERÍCIA ({countPericia})
        </button>

        <button onClick={() => setFiltroAtivo('NORMAL')} className={`px-4 py-2 rounded-lg text-[10px] font-black transition-all ${filtroAtivo === 'NORMAL' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
          🛡️ PATRULHA ({countNormais})
        </button>

        <button onClick={() => setFiltroAtivo('TODAS')} className={`px-4 py-2 rounded-lg text-[10px] font-black transition-all ${filtroAtivo === 'TODAS' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
          🌐 TODAS ({viaturas.length})
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {viaturasFiltradas.map((vtr) => {
          // Ajuste fino: Alerta visual de sinistro apenas para Acidente e Tombamento
          const isSinistro = ['ACIDENTE', 'TOMBAMENTO'].includes(vtr.statusExibicao);
          const isOperacionalCritico = vtr.statusExibicao === 'EM OCORRENCIA';
          const isOff = vtr.statusExibicao === 'OFF';
          const classeSirene = CORES_SIRENE[vtr.sireneModo] || CORES_SIRENE['OFF'];

          return (
            <div
              key={vtr.id}
              onClick={() => navigate(`/vtr/${vtr.id}`)}
              className={`bg-white shadow-2xl rounded-2xl overflow-hidden border-t-8 flex flex-col transition-all duration-300 cursor-pointer hover:scale-[1.01] ${(isSinistro || isOperacionalCritico) ? 'ring-4 ring-red-500/30' : ''} ${isOff ? 'opacity-75 grayscale-[0.5]' : ''}`}
              style={{ borderTopColor: vtr.corStatus }}
            >
              <div className="h-44 w-full relative bg-slate-200">
                <MapaCard latitude={vtr.latitude} longitude={vtr.longitude} corStatus={vtr.corStatus} inclinacao={vtr.incX} />
               <div className="absolute top-3 right-3 z-[50] flex flex-col gap-2 items-end">
  <div 
    className={`px-3 py-1 rounded-full text-[10px] font-black uppercase shadow-sm transition-colors duration-300 ${
      isSinistro 
        ? 'bg-red-600 text-white' 
        : isOperacionalCritico 
          ? 'bg-[#a855f7] text-white' // ROXO para Ocorrência
          : 'bg-white/90'
    }`}
    style={!(isSinistro || isOperacionalCritico) ? { color: vtr.corStatus, border: `1px solid ${vtr.corStatus}44` } : {}}
  >
    {vtr.statusExibicao}
  </div>
  
  <div className={`px-2 py-0.5 rounded text-[8px] font-black border transition-colors duration-500 ${vtr.sireneLigada ? 'animate-pulse' : ''} ${classeSirene}`}>
    SIRENE: {vtr.sireneModo}
  </div>
</div>
              </div>

              <div className="p-5 flex flex-col gap-4 text-slate-800">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-black uppercase tracking-tighter leading-none">{vtr.prefixoExibicao}</h3>
                    <div className="text-[10px] text-slate-500 font-bold flex items-center gap-1 mt-2 truncate max-w-[200px]">
                      <Navigation size={12} className="text-blue-500" />
                      {vtr.enderecoExibicao}
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">Bateria</span>
                    <div className={`flex items-center gap-1 font-black ${vtr.nivelBateria < 12 ? 'text-red-500 animate-pulse' : 'text-slate-700'}`}>
                      <Zap size={12} /> {vtr.nivelBateria}V
                    </div>
                  </div>
                </div>

                <div className="flex flex-col bg-slate-50 rounded-xl border border-slate-100 overflow-hidden">
                  <div className={`py-3 text-center border-b border-slate-200/60 transition-all ${vtr.temAltaVelocidade ? 'bg-red-600 text-white' : ''}`}>
                    <p className={`text-[8px] font-bold uppercase ${vtr.temAltaVelocidade ? 'text-white' : 'text-slate-400'}`}>Velocidade Real</p>
                    <p className="text-3xl font-black">{vtr.velocidade || 0} <span className="text-xs italic">Km/h</span></p>
                  </div>
                  <div className="w-full h-20"><GraficoAcel data={vtr.historicoAcel} corStatus={vtr.corStatus} /></div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 flex items-center gap-3">
                    <div className="p-2 bg-white rounded-md shadow-sm text-blue-500"><Gauge size={16} /></div>
                    <div>
                      <p className="text-[7px] font-bold text-slate-400 uppercase">Km Diário</p>
                      <p className="text-[11px] font-black text-slate-800">{vtr.kmDiario.toFixed(2)} KM</p>
                      <p className="text-[7px] font-bold text-slate-400 uppercase">Odômetro Total</p>
                      <p className="text-[11px] font-black text-slate-800">{vtr.odometroTotal.toFixed(1)} KM</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 flex items-center gap-3">
                    <div className="p-2 bg-white rounded-md shadow-sm text-orange-500"><Shield size={16} /></div>
                    <div>
                      <p className="text-[7px] font-bold text-slate-400 uppercase font-mono">Incl. Y</p>
                      <p className={`text-[10px] font-black ${Math.abs(vtr.incY) > 45 ? 'text-red-500 animate-pulse' : 'text-slate-800'}`}>
                        {vtr.incY?.toFixed(1)}°
                      </p>
                      <p className="text-[7px] font-bold text-slate-400 uppercase">Inclin. X</p>
                      <p className={`text-[11px] font-black ${Math.abs(vtr.incX) > 45 ? 'text-red-500' : 'text-slate-800'}`}>{vtr.incX?.toFixed(1)}°</p>
                    </div>
                  </div>
                </div>

               {isSinistro && (
  <div className="bg-red-600 text-white text-[10px] font-black p-3 rounded-xl flex items-center justify-center gap-2 animate-bounce uppercase shadow-lg shadow-red-500/20">
    <AlertTriangle size={16} /> ALERTA DE SINISTRO: {vtr.statusExibicao}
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

// --- RESUMO DO FUNCIONAMENTO DA CLASSE (O QUE ELA FAZ) ---
/**
 * 1. CENTRALIZAÇÃO DE STATUS OPERACIONAIS: O componente consolida a telemetria em tempo real, mapeando o novo status de TOMBAMENTO e eliminando o antigo "Capotamento", garantindo conformidade com o Back-end.
 * 2. SOBERANIA DO ESTADO TÉCNICO: Implementa uma hierarquia onde os status EM_ANALISE e MANUTENCAO assumem a cor Amarela (#eab308), sobrepondo-se a alertas de sensores para evitar poluição visual em viaturas sob custódia.
 * 3. MOTOR DE FILTRAGEM DINÂMICA: Gerencia a visualização da frota através de botões de categoria (Críticos, Perícia, Abordagem), com contadores sincronizados que utilizam a mesma lógica de triagem dos cards.
 * 4. TELEMETRIA VISUAL AVANÇADA: Renderiza para cada viatura um mini-mapa, gráfico de aceleração (força G) e indicadores críticos como voltagem da bateria, odômetro e inclinação nos eixos X/Y.
 * 5. ALERTA DE SINISTRO PRIORITÁRIO: Exibe um banner de atenção animado apenas para eventos de ACIDENTE e TOMBAMENTO, permitindo uma resposta imediata do operador da central.
 */