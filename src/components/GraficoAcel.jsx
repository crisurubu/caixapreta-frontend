import React from 'react';
import { LineChart, Line, ResponsiveContainer, YAxis, ReferenceLine } from 'recharts';

const GraficoAcel = ({ data, corStatus }) => {
  return (
    /* Mudamos a borda para reagir levemente à cor do status */
    <div className="w-full h-20 bg-slate-900 rounded-lg p-1 relative overflow-hidden border" 
         style={{ borderColor: `${corStatus}33` }}> 
      
      {/* CORRIGIDO: text-blue-400 removido, agora usa a corStatus ou branco com opacidade */}
      <p className="absolute top-1 left-2 text-[7px] font-bold uppercase z-10 tracking-widest opacity-70"
         style={{ color: corStatus }}>
        G-Force Live
      </p>
      
      <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
        <LineChart data={data} margin={{ top: 10, right: 5, left: 5, bottom: 5 }}>
          <YAxis hide domain={[-3, 3]} />
          {/* Linha de referência mais discreta */}
          <ReferenceLine y={0} stroke="#1e293b" strokeDasharray="3 3" />
          <Line 
            type="monotone" 
            dataKey="g" 
            stroke={corStatus} 
            strokeWidth={2} 
            dot={false} 
            isAnimationActive={false}
            /* Adiciona um leve brilho na linha do gráfico */
            style={{ filter: `drop-shadow(0px 0px 3px ${corStatus})` }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default GraficoAcel;