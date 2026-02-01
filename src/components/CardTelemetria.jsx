import React from 'react';
import { 
  Battery, Signal, Move3d, Gauge, 
  Siren, Zap, Map as MapIcon, History 
} from 'lucide-react';

const CardTelemetria = ({ 
  bateria, gpsStatus, status, inclinacao, alerta, 
  statusSirene, velocidade, forcaG, kmDiario, odometroTotal 
}) => {
  
  const statusUpper = status ? status.toUpperCase() : 'PATRULHANDO';
  const sireneUpper = statusSirene ? statusSirene.toUpperCase() : 'OFF';

  const sensores = [
    { 
      label: 'VELOCIDADE', 
      valor: velocidade?.toFixed(0) || 0, 
      unidade: 'KM/H',
      icon: <Gauge size={14} />, 
      cor: 'text-cyan-400',
      glow: 'shadow-[0_0_15px_rgba(34,211,238,0.2)]',
      percent: Math.min((velocidade / 180) * 100, 100)
    },
    { 
      label: 'FORÇA_G', 
      valor: forcaG?.toFixed(2) || 0, 
      unidade: 'G-FORCE',
      icon: <Zap size={14} />, 
      cor: forcaG > 1.5 ? 'text-red-500' : 'text-yellow-400',
      glow: forcaG > 1.5 ? 'shadow-[0_0_15px_rgba(239,68,68,0.3)]' : 'shadow-[0_0_15px_rgba(250,204,21,0.1)]',
      percent: Math.min((forcaG / 4) * 100, 100)
    },
    { 
      label: 'BATERIA', 
      valor: bateria?.toFixed(1) || 0, 
      unidade: 'VOLTS',
      icon: <Battery size={14} />, 
      cor: bateria < 12 ? 'text-red-500' : 'text-emerald-400',
      glow: 'shadow-[0_0_10px_rgba(52,211,153,0.1)]',
      percent: (bateria / 15) * 100
    },
   { 
      label: 'SIRENE', 
      valor: sireneUpper, 
      unidade: 'LOGIC',
      icon: <Siren size={14} />, 
      // CORES OFICIAIS FLASH ENGENHARIA
      cor: sireneUpper === 'EMERGENCIA' ? 'text-red-500' : 
           sireneUpper === 'ABORDAGEM' ? 'text-orange-500' : 
           sireneUpper === 'PATRULHA' ? 'text-emerald-500' : 'text-slate-500',
      
      glow: sireneUpper === 'EMERGENCIA' ? 'shadow-[0_0_20px_rgba(239,68,68,0.4)]' :
            sireneUpper === 'ABORDAGEM' ? 'shadow-[0_0_20px_rgba(249,115,22,0.3)]' :
            sireneUpper === 'PATRULHA' ? 'shadow-[0_0_15px_rgba(16,185,129,0.2)]' : '',
            
      percent: sireneUpper !== 'OFF' ? 100 : 0
    }
  ];

  const infoSecundaria = [
    { label: 'KM_DIA', val: kmDiario?.toFixed(1), icon: <MapIcon size={12} /> },
    { label: 'ODO_TOTAL', val: odometroTotal?.toFixed(0), icon: <History size={12} /> },
    { label: 'INCLIN', val: `${inclinacao?.toFixed(0)}°`, icon: <Move3d size={12} /> },
    { label: 'GPS', val: gpsStatus === 'OK' ? 'SINC' : 'FAIL', icon: <Signal size={12} /> },
  ];

  return (
    <div className="space-y-3 font-mono">
      {/* GRID PRINCIPAL - SENSORES DINÂMICOS */}
      <div className="grid grid-cols-2 gap-3">
        {sensores.map((s, i) => (
          <div key={i} className={`relative bg-black/40 border border-white/5 p-3 rounded-tr-xl overflow-hidden group hover:border-white/20 transition-all ${s.glow}`}>
            {/* Background Decorativo - Scanline */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.02),rgba(0,0,255,0.02))] z-0 bg-[length:100%_2px,3px_100%]" />
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-1">
                <span className={`p-1 rounded bg-white/5 ${s.cor}`}>{s.icon}</span>
                <span className="text-[8px] text-white/30 font-black tracking-widest uppercase">{s.label}</span>
              </div>
              
              <div className="flex items-baseline gap-1">
                <span className={`text-2xl font-black italic tracking-tighter ${s.cor}`}>
                  {s.valor}
                </span>
                <span className="text-[7px] text-slate-500 font-bold">{s.unidade}</span>
              </div>

              {/* Mini Barra de Progresso Estilizada */}
              <div className="w-full h-[3px] bg-white/5 mt-2 flex">
                <div 
                  className={`h-full transition-all duration-1000 ${s.cor.replace('text', 'bg')}`}
                  style={{ width: `${s.percent}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* GRID SECUNDÁRIO - INFO COMPACTA */}
      <div className="grid grid-cols-4 gap-2">
        {infoSecundaria.map((info, idx) => (
          <div key={idx} className="bg-[#0a0a0a] border-b border-white/10 p-2 flex flex-col items-center group">
            <div className="text-white/20 group-hover:text-white/60 transition-colors">{info.icon}</div>
            <span className="text-[6px] text-white/40 mt-1 uppercase tracking-tighter">{info.label}</span>
            <span className="text-[9px] font-black text-slate-300">{info.val}</span>
          </div>
        ))}
      </div>

      {/* STATUS BAR FINAL - O "TOQUE ANIMAL" */}
      <div className="bg-emerald-500/5 border border-emerald-500/20 p-2 rounded-sm flex items-center justify-between overflow-hidden relative">
        <div className="absolute top-0 left-0 h-full w-1 bg-emerald-500 animate-pulse" />
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-[8px] font-black text-emerald-500 tracking-widest">SISTEMA_OPERACIONAL_ATIVO</span>
        </div>
        <span className="text-[9px] font-mono text-emerald-200/50 italic">
          vtr_mod.{statusUpper}
        </span>
      </div>
    </div>
  );
};

export default CardTelemetria;

/**
 * --- O QUE ESTE CÓDIGO FAZ (DESIGN "NUNCA VISTO") ---
 * 1. HUD SCANLINES: Adicionamos um efeito de linhas de monitor antigo (CRT) via gradiente no fundo dos cards.
 * 2. GLOW DINÂMICO: Os cards principais emitem um brilho (glow) sutil na cor do sensor, criando profundidade no fundo preto.
 * 3. TIPOGRAFIA DE IMPACTO: Velocidade e G-Force agora usam tamanhos grandes e itálicos para passar sensação de movimento.
 * 4. BARRAS DE CARGA: Cada sensor principal tem sua própria barra de progresso tática na base do card.
 * 5. SEPARAÇÃO DE NÍVEIS: Dividimos o que é "Vital" (Velocidade, Força G, Bateria) do que é "Histórico" (KM, Odo), limpando a visão do operador.
 */