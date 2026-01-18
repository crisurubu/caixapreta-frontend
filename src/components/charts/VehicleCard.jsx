import React from 'react';
import { Battery, ChevronLeft, Move3d, Navigation, Activity, Satellite, Siren, Bell, MapPin, Gauge } from 'lucide-react';
import { useNavigate } from 'react-router-dom'; // 1. Importe o hook
import MapaCard from "../MapaCard.jsx";

// 1. COMPONENTE DO SENSOR PEQUENO (Sirene Colorida) - MANTIDO ORIGINAL
const MiniSensorSirene = ({ icon, label, modo }) => {
  const config = {
    'PATRULHA': {
      bg: 'bg-emerald-50 border-emerald-200',
      text: 'text-emerald-600',
      iconColor: 'text-emerald-500',
      anim: 'animate-pulse'
    },
    'ABORDAGEM': {
      bg: 'bg-orange-50 border-orange-200',
      text: 'text-orange-600',
      iconColor: 'text-orange-500',
      anim: 'animate-pulse'
    },
    'EMERGENCIA': {
      bg: 'bg-red-50 border-red-200',
      text: 'text-red-600',
      iconColor: 'text-red-500',
      anim: 'animate-bounce'
    },
    'OFF': {
      bg: 'bg-slate-50 border-slate-100',
      text: 'text-slate-800',
      iconColor: 'text-slate-400',
      anim: ''
    }
  };

  const estilo = config[modo?.toUpperCase()] || config['OFF'];

  return (
    <div className={`flex flex-col items-center p-2 rounded-lg border transition-all duration-500 ${estilo.bg} ${estilo.anim}`}>
      <span className={`${estilo.iconColor}`}>{icon}</span>
      <p className="text-[6px] font-black text-slate-400 uppercase mt-1 text-center">{label}</p>
      <p className={`text-[9px] font-black ${estilo.text}`}>{modo || 'OFF'}</p>
    </div>
  );
};

// 2. COMPONENTE DO SENSOR GENÉRICO - MANTIDO ORIGINAL
const MiniSensor = ({ icon, label, val, crit }) => (
  <div className={`flex flex-col items-center p-2 rounded-lg border transition-all ${crit ? 'bg-red-50 border-red-200 animate-pulse' : 'bg-slate-50 border-slate-100'}`}>
    <span className={crit ? 'text-red-500' : 'text-slate-400'}>{icon}</span>
    <p className="text-[6px] font-black text-slate-400 uppercase mt-1 text-center">{label}</p>
    <p className={`text-[9px] font-black ${crit ? 'text-red-600' : 'text-slate-800'}`}>{val}</p>
  </div>
);

// 3. COMPONENTE PRINCIPAL DO CARD - INTEGRANDO KM SEM REMOVER NADA
const VehicleCard = ({ vtr }) => {
  const navigate = useNavigate();
  // Lógica de Dados
  const statusPrincipal = vtr.statusOperacional || "PATRULHANDO";
  const modoSirene = vtr.statusSirene?.toUpperCase() || "OFF";
  const inclinacaoReal = vtr.incX ?? 0;
  const forcaGReal = vtr.forcaG ?? 1.0;

  const alertaBruto = vtr.alertaAdicional || "";
  const temAltaVelocidade = alertaBruto.includes('VELOCIDADE');
  const temBateriaBaixa = alertaBruto.includes('BATERIA');

  // Configuração de Cores
  const CORES = {
  VERMELHO: '#ef4444',
  LARANJA: '#f97316',
  VERDE: '#22c55e',
  ROXO: '#a855f7',
  ESMERALDA: '#10b981',
  AMARELO: '#eab308' // <--- ADICIONE ESTA LINHA
};

  const bgBadge = {
    'PATRULHA': 'bg-emerald-500',
    'ABORDAGEM': 'bg-orange-500',
    'EMERGENCIA': 'bg-red-600'
  };

 let corStatus = CORES.VERDE;

  // Lógica de Prioridade de Cores
  if (statusPrincipal === "TOMBAMENTO" || statusPrincipal === "ACIDENTE") {
    corStatus = CORES.VERMELHO;
  } 
  // Agrupando Manutenção e Análise no Amarelo
  else if (
    statusPrincipal === "EM ANÁLISE" || 
    statusPrincipal === "EM_ANALISE" || 
    statusPrincipal === "MANUTENCAO" ||
    statusPrincipal === "MANUTENÇÃO"
  ) {
    corStatus = CORES.AMARELO; 
  } 
  else if (statusPrincipal === "ABORDAGEM" || modoSirene === "ABORDAGEM") {
    corStatus = CORES.LARANJA;
  } 
  else if (modoSirene === "EMERGENCIA") {
    corStatus = CORES.ROXO;
  }

  return (

    <div className={`bg-white border-t-8 rounded-2xl overflow-hidden shadow-xl transition-all ${statusPrincipal === "TOMBAMENTO" ? 'ring-4 ring-red-500/20' : ''}`}
      style={{ borderTopColor: corStatus }}>

      {/* HEADER - ALTERADO PARA INCLUIR O BOTÃO VOLTAR */}
      <div className="p-3 flex justify-between items-center bg-slate-50 border-b">
        <div className="flex items-center gap-3"> {/* Container para alinhar botão e textos */}

          {/* BOTÃO VOLTAR ADICIONADO AQUI */}
          <button
            onClick={() => navigate(-1)}
            className="p-1 hover:bg-slate-200 rounded-full transition-colors"
          >
            <ChevronLeft size={20} className="text-slate-600" />
          </button>

          <div className="flex flex-col">
            <span className="text-slate-900 font-black font-mono text-sm uppercase">{vtr.prefixo}</span>
            <div className="flex items-center gap-1">
              <div className={`w-2 h-2 rounded-full ${statusPrincipal !== "PATRULHANDO" && 'animate-pulse'}`}
                style={{ backgroundColor: corStatus }}></div>
              <span className="text-[10px] font-mono font-bold uppercase" style={{ color: corStatus }}>
                {statusPrincipal}
              </span>
            </div>
          </div>
        </div>

        {modoSirene !== 'OFF' && (
          <div className={`${bgBadge[modoSirene] || 'bg-slate-600'} text-white px-2 py-1 rounded text-[8px] font-black animate-bounce flex items-center gap-1 shadow-md`}>
            <Siren size={10} /> SIRENE: {modoSirene}
          </div>
        )}
      </div>

      {/* MAPA - ORIGINAL */}
      <div className="h-32 w-full relative">
        <MapaCard
          latitude={vtr.latitude}
          longitude={vtr.longitude}
          status={statusPrincipal}
          inclinacao={inclinacaoReal}
          corStatus={corStatus}
        />
      </div>

      <div className="p-4 space-y-4">
        {/* ENDEREÇO - ORIGINAL */}
        <div className="flex items-start gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
          <MapPin size={14} className="text-blue-500 mt-0.5" />
          <div className="text-[10px] font-bold text-slate-700 leading-tight">
            {vtr.endereco || "Buscando localização..."}
          </div>
        </div>

        {/* VELOCIDADE - APENAS ESTE BLOCO TEM ANIMAÇÃO SE FOR ALTA VELOCIDADE */}
        <div className={`rounded-xl p-3 border transition-all duration-500 ${temAltaVelocidade ? 'bg-red-600 border-red-700 animate-pulse' : 'bg-slate-900 border-slate-800'}`}>
          <div className="flex justify-around items-center">
            <div className="text-center">
              <p className={`text-[7px] font-bold uppercase ${temAltaVelocidade ? 'text-white' : 'text-slate-500'}`}>Velocidade</p>
              <span className="text-2xl font-black font-mono text-white">{vtr.velocidade}</span>
              <span className={`text-[8px] ml-1 ${temAltaVelocidade ? 'text-white' : 'text-slate-500'}`}>KM/H</span>
            </div>
            <div className={`w-px h-8 ${temAltaVelocidade ? 'bg-red-400' : 'bg-slate-700'}`}></div>
            <div className="text-center">
              <p className={`text-[7px] font-bold uppercase ${temAltaVelocidade ? 'text-white' : 'text-slate-500'}`}>Impacto</p>
              <span className={`text-xl font-black font-mono ${forcaGReal > 2.0 || temAltaVelocidade ? 'text-white' : 'text-emerald-400'}`}>
                {forcaGReal.toFixed(2)}G
              </span>
            </div>
          </div>

          {/* BARRA DE KM DIÁRIO (NOVA INSERÇÃO DENTRO DO BLOCO PRETO) */}
          <div className="mt-2 pt-2 border-t border-slate-800 flex justify-between items-center px-2">
            <div className="flex items-center gap-1">
              <Gauge size={10} className="text-emerald-500" />
              <p className="text-[8px] font-bold text-slate-400 uppercase">Km Hoje</p>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-xs font-black font-mono text-emerald-400">
                {(vtr.kmDiario || 0).toFixed(2)}
              </span>
              <span className="text-[7px] text-slate-500 font-bold">KM</span>
            </div>
          </div>
        </div>


        {/* GRID DE SENSORES - REAGE À BATERIA BAIXA NA STRING */}
        <div className="grid grid-cols-3 gap-2">
          <MiniSensor
            icon={<Battery size={14} />}
            label="BATERIA"
            val={`${vtr.nivelBateria}V`}
            crit={temBateriaBaixa || vtr.nivelBateria < 12}
          />
          <MiniSensor icon={<Move3d size={14} />} label="INCLIN." val={`${inclinacaoReal}°`} crit={Math.abs(inclinacaoReal) > 45} />
          <MiniSensorSirene icon={<Bell size={14} />} label="SIRENE" modo={modoSirene} />
          <MiniSensor icon={<Navigation size={14} />} label="TRAVA" val={vtr.bloqueada ? 'BLOQ' : 'LIVRE'} crit={vtr.bloqueada} />
          <MiniSensor icon={<Satellite size={14} />} label="GPS" val={vtr.gpsValido ? 'OK' : 'FAIL'} />

          {/* MANTIVE A ESTRUTURA, mas agora mostra o Odômetro Total (Manutenção) */}
          <MiniSensor
            icon={<Activity size={14} />}
            label="MANUTENÇÃO"
            val={`${(vtr.odometroTotal || 0).toFixed(0)} KM`}
          />
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;