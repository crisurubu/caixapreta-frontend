import React from 'react';
import {
  LineChart, Line, ResponsiveContainer, YAxis,
  ReferenceLine, Tooltip, CartesianGrid, AreaChart, Area
} from 'recharts';

const GraficoAcel = ({ data, corStatus }) => {
  // Tooltip Customizado - Estilo Cursor de Mira
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black/90 border border-white/20 backdrop-blur-md p-2 shadow-2xl">
          <p className="text-[10px] font-black font-mono text-white/50 mb-0.5 uppercase tracking-tighter">
            Impact_Vector
          </p>
          <p className="text-sm font-black font-mono" style={{ color: corStatus }}>
            {payload[0].value.toFixed(2)} <span className="text-[8px]">G</span>
          </p>
          <p className="text-[8px] font-mono text-slate-500">{payload[0].payload.time}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full group relative">
      {/* Label Flutuante com Efeito de Scanline */}
      <div className="absolute top-2 left-3 z-20 flex items-center gap-2 pointer-events-none">
        <div className="w-1 h-3 animate-pulse" style={{ backgroundColor: corStatus }} />
        <span className="text-[9px] font-black font-mono tracking-[0.2em] uppercase opacity-80" style={{ color: corStatus }}>
          Inertial_Sensor_Live
        </span>
      </div>
      {/* Container do Gráfico - ADICIONADO minHeight PARA EVITAR ERRO DE RENDER */}
      <div
        className="w-full h-32 bg-[#050505] rounded-sm relative overflow-hidden border transition-all duration-500"
        style={{
          borderColor: `${corStatus}22`,
          boxShadow: `inset 0 0 20px ${corStatus}11`,
          minHeight: '128px', // <--- Adicione isso para o Recharts não se perder
          minWidth: '100px'   // <--- Adicione isso também
        }}
      >
        {/* Grade de Fundo Estilo Radar */}
        <div className="absolute inset-0 opacity-10 pointer-events-none"
          style={{ backgroundImage: `linear-gradient(${corStatus}22 1px, transparent 1px), linear-gradient(90deg, ${corStatus}22 1px, transparent 1px)`, bgSize: '20px 20px' }}
        />

        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={`${corStatus}11`} vertical={false} />

            <YAxis hide domain={[-3, 3]} />

            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: corStatus, strokeWidth: 1, strokeDasharray: '4 4' }}
              isAnimationActive={false}
            />

            <ReferenceLine y={0} stroke={corStatus} strokeOpacity={0.2} />

            {/* Sombra de Brilho Sob a Linha (Efeito Neon) */}
            <Line
              type="monotone"
              dataKey="g"
              stroke={corStatus}
              strokeWidth={3}
              dot={false}
              isAnimationActive={false}
              style={{ filter: `drop-shadow(0px 0px 8px ${corStatus})` }}
            />
          </LineChart>
        </ResponsiveContainer>

        {/* Efeito de Reflexo de Vidro */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-white/5 to-transparent opacity-30" />
      </div>

      {/* Indicadores de Limite Tático */}
      <div className="flex justify-between mt-1 px-1 opacity-40">
        <span className="text-[7px] font-mono text-white tracking-widest">-3.0G</span>
        <span className="text-[7px] font-mono text-white tracking-widest">0.0G</span>
        <span className="text-[7px] font-mono text-white tracking-widest">+3.0G</span>
      </div>
    </div>
  );
};

export default GraficoAcel;

/**
 * --- O QUE ESTE CÓDIGO FAZ (RESUMO) ---
 * 1. TOOLTIP TÁTICO: Ao passar o mouse, abre um visor preto translúcido com o valor exato do pico de G e o horário do evento.
 * 2. CURSOR DE MIRA: O cursor do mouse vira uma linha vertical tracejada na cor do status, facilitando a leitura de picos.
 * 3. VISUAL OSCILOSCÓPIO: Adicionada uma grade (Grid) tática e sombras neon (drop-shadow) na linha para parecer um monitor de hardware.
 * 4. ESCALABILIDADE: Definido domínio fixo de [-3, 3]G para que o operador perceba visualmente a gravidade do impacto (picos altos preenchem o gráfico).
 * 5. ESTILIZAÇÃO DINÂMICA: Todo o brilho e as bordas reagem à corStatus enviada pelo sistema.
 */