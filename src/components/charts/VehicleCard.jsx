import React from 'react';
import { Battery, ChevronLeft, Move3d, Navigation, Activity, Satellite, Siren, Bell, MapPin, Gauge, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import MapaCard from "../MapaCard.jsx";

// 1. COMPONENTE DO SENSOR PEQUENO (Sirene Limpa)
const MiniSensorSirene = ({ icon, label, modo }) => {
  const config = {
    'PATRULHA': { bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-600', iconColor: 'text-emerald-500', anim: 'animate-pulse' },
    'ABORDAGEM': { bg: 'bg-orange-50 border-orange-200', text: 'text-orange-600', iconColor: 'text-orange-500', anim: 'animate-pulse' },
    'EMERGENCIA': { bg: 'bg-red-50 border-red-200', text: 'text-red-600', iconColor: 'text-red-500', anim: 'animate-bounce' },
    'OFF': { bg: 'bg-slate-100 border-slate-200', text: 'text-slate-500', iconColor: 'text-slate-400', anim: '' }
  };

  const estilo = config[modo?.toUpperCase()] || config['OFF'];

  return (
    <div className={`flex flex-col items-center p-2 rounded-xl border transition-all duration-500 ${estilo.bg} ${estilo.anim}`}>
      <span className={`${estilo.iconColor}`}>{icon}</span>
      <p className="text-[6px] font-black text-slate-400 uppercase mt-1 text-center">{label}</p>
      <p className={`text-[9px] font-black ${estilo.text}`}>{modo || 'OFF'}</p>
    </div>
  );
};

// 2. COMPONENTE DO SENSOR GENÉRICO
const MiniSensor = ({ icon, label, val, crit, disabled }) => (
  <div className={`flex flex-col items-center p-2 rounded-xl border transition-all 
    ${disabled ? 'bg-slate-50 border-slate-100 opacity-60' : crit ? 'bg-red-50 border-red-200 animate-pulse' : 'bg-slate-50 border-slate-100'}`}>
    <span className={disabled ? 'text-slate-300' : crit ? 'text-red-500' : 'text-slate-400'}>{icon}</span>
    <p className="text-[6px] font-black text-slate-400 uppercase mt-1 text-center">{label}</p>
    <p className={`text-[9px] font-black ${disabled ? 'text-slate-400' : crit ? 'text-red-800' : 'text-slate-800'}`}>{val}</p>
  </div>
);

// 3. COMPONENTE PRINCIPAL DO CARD
const VehicleCard = ({ vtr }) => {
  const navigate = useNavigate();

  // Limpeza de Status para Auditoria (Removendo códigos técnicos)
  const formatarStatus = (status) => {
    const s = status?.toUpperCase() || "OFF";
    if (s === "LIBERADO_PARA_SAIDA") return "EM OPERAÇÃO";
    if (s === "EM_ANALISE") return "VERIFICANDO ALERTA";
    if (s === "PATRULHANDO") return "EM PATRULHA";
    return s.replace(/_/g, ' ');
  };

  const statusExibicao = formatarStatus(vtr.statusOperacional);
  const isOff = vtr.statusOperacional?.toUpperCase() === "OFF";
  const modoSirene = isOff ? "OFF" : (vtr.statusSirene?.toUpperCase() || "OFF");

  const inclinacaoReal = isOff ? 0 : (vtr.incX ?? 0);
  const forcaGReal = isOff ? 0 : (vtr.forcaG ?? 1.0);
  
  // Cores de Identificação Visual (Padrão de Auditoria)
  const CORES = {
    VERMELHO: '#ef4444',
    LARANJA: '#f97316',
    VERDE: '#22c55e',
    ROXO: '#a855f7',
    AMARELO: '#eab308',
    CINZA: '#94a3b8'
  };

  let corStatus = CORES.CINZA;
  if (!isOff) {
    if (["TOMBAMENTO", "ACIDENTE", "IMPACTO"].some(t => statusExibicao.includes(t))) corStatus = CORES.VERMELHO;
    else if (statusExibicao.includes("VERIFICANDO")) corStatus = CORES.AMARELO;
    else if (modoSirene === "ABORDAGEM") corStatus = CORES.LARANJA;
    else if (modoSirene === "EMERGENCIA") corStatus = CORES.ROXO;
    else corStatus = CORES.VERDE;
  }

  return (
    <div className={`bg-white border-t-[10px] rounded-[2.5rem] overflow-hidden shadow-2xl transition-all duration-700 
      ${isOff ? 'grayscale-[0.8]' : ''}`}
      style={{ borderTopColor: corStatus }}>

      {/* HEADER LIMPO */}
      <div className="p-5 flex justify-between items-center bg-slate-50/50 border-b border-slate-100">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-white hover:shadow-md rounded-full transition-all">
            <ChevronLeft size={18} className="text-slate-400" />
          </button>
          <div className="flex flex-col">
            <span className="text-slate-950 font-black font-mono text-lg tracking-tighter uppercase">{vtr.prefixo}</span>
            <div className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${!isOff && 'animate-ping'}`} style={{ backgroundColor: corStatus }} />
              <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: corStatus }}>
                {isOff ? "SEM SINAL" : statusExibicao}
              </span>
            </div>
          </div>
        </div>

        {!isOff && (forcaGReal > 2.5) && (
          <div className="bg-red-600 text-white px-3 py-1.5 rounded-xl text-[9px] font-black animate-bounce flex items-center gap-2 shadow-lg">
            <ShieldAlert size={12} /> IMPACTO DETECTADO
          </div>
        )}
      </div>

      {/* MAPA INTEGRADO */}
      <div className="h-40 w-full relative group">
        <MapaCard
          latitude={vtr.latitude}
          longitude={vtr.longitude}
          status={statusExibicao}
          inclinacao={inclinacaoReal}
          corStatus={corStatus}
        />
        {isOff && (
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] z-10 flex items-center justify-center">
            <div className="bg-white/90 text-slate-900 text-[9px] px-4 py-2 rounded-full font-black shadow-2xl">
              PROTOCOLO DE SEGURANÇA: OFFLINE
            </div>
          </div>
        )}
      </div>

      <div className="p-6 space-y-6">
        {/* LOCALIZAÇÃO (Sem termos técnicos de GPS) */}
        <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 shadow-inner">
          <MapPin size={18} className={isOff ? "text-slate-300" : "text-blue-500"} />
          <div className="text-[11px] font-bold text-slate-700 italic">
            {isOff ? "Última posição registrada no histórico" : (vtr.endereco || "Sinal de localização ativo...")}
          </div>
        </div>

        {/* MÉTRICAS DE IMPACTO E VELOCIDADE */}
        <div className={`rounded-[2rem] p-5 border transition-all duration-500 ${forcaGReal > 3 ? 'bg-red-600 border-red-700 shadow-red-500/20 shadow-2xl' : 'bg-slate-900 border-slate-800 shadow-xl'}`}>
          <div className="flex justify-around items-center">
            <div className="text-center">
              <p className="text-[8px] font-black uppercase text-slate-500 mb-1">Velocidade Atual</p>
              <div className="flex items-baseline justify-center">
                <span className="text-3xl font-black font-mono text-white">{isOff ? "0" : vtr.velocidade}</span>
                <span className="text-[10px] ml-1 text-slate-400 font-bold uppercase">km/h</span>
              </div>
            </div>
            <div className="w-px h-10 bg-slate-800" />
            <div className="text-center">
              <p className="text-[8px] font-black uppercase text-slate-500 mb-1">Impacto (G)</p>
              <span className={`text-3xl font-black font-mono ${isOff ? 'text-slate-700' : forcaGReal > 2.5 ? 'text-white' : 'text-emerald-400'}`}>
                {forcaGReal.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* GRADE DE SENSORES PERICIAIS */}
        <div className="grid grid-cols-3 gap-3">
          <MiniSensor
            icon={<Battery size={16} />}
            label="Bateria"
            val={isOff ? "---" : `${Number(vtr.nivelBateria || 0).toFixed(1)}V`}
            crit={!isOff && vtr.nivelBateria < 11.5}
            disabled={isOff}
          />
          <MiniSensor
            icon={<Move3d size={16} />}
            label="Inclinação"
            val={`${Number(inclinacaoReal || 0).toFixed(0)}°`}
            crit={!isOff && Math.abs(inclinacaoReal) > 40}
            disabled={isOff}
          />
          <MiniSensorSirene
            icon={<Siren size={16} />}
            label="Sirene"
            modo={modoSirene}
          />
          <MiniSensor
            icon={<Navigation size={16} />}
            label="Sinal GPS"
            val={isOff ? 'PERDIDO' : 'ESTÁVEL'}
            crit={isOff}
          />
          <MiniSensor
            icon={<Satellite size={16} />}
            label="Transmissão"
            val={isOff ? 'OFFLINE' : 'EM TEMPO REAL'}
            crit={isOff}
          />
          <MiniSensor
            icon={<Activity size={16} />}
            label="Total Rodado"
            val={`${Number(vtr.odometroTotal || 0).toFixed(0)} KM`}
          />
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;

// --- RESUMO DO COMPONENTE ---
/**
 * 1. LIMPEZA DE STATUS: Substituídos códigos como "LIBERADO_PARA_SAIDA" por "EM OPERAÇÃO" e "EM_ANALISE" por "VERIFICANDO ALERTA".
 * 2. FOCO PERICIAL: Aumentado o destaque para Força G e Velocidade, que são os dados vitais para auditoria de acidentes.
 * 3. IDENTIDADE VISUAL: O card agora usa bordas mais arredondadas (2.5rem) e sombras profundas, seguindo o padrão de "Dossiê" que estabelecemos.
 * 4. FEEDBACK DE ERRO: Se a viatura estiver em estado crítico (G > 2.5), um badge de "IMPACTO DETECTADO" aparece no topo para o perito não ignorar.
 */