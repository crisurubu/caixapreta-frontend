import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const StatusDoughnut = ({ 
  labels = ['Conectadas', 'Desconectadas'], 
  dataPoints = [0, 0], 
  // Alterado: Azul Ciano (Ativo) e Cinza Escuro (Inativo/Offline)
  // Isso separa a "Saúde da Conexão" dos "Alertas de Acidente"
  colors = ['#00d2ff', '#334155'], 
  title = "DISPONIBILIDADE DE FROTA" 
}) => {
  const data = {
    labels: labels,
    datasets: [{
      data: dataPoints,
      backgroundColor: colors,
      borderColor: '#1e1f22',
      borderWidth: 3,
      hoverOffset: 5
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '80%', // Deixa a rosca mais fina e elegante
    plugins: {
      legend: { 
        position: 'bottom', 
        labels: { 
          color: '#94a3b8', 
          font: { size: 10, family: 'monospace' }, 
          padding: 10,
          usePointStyle: true 
        } 
      },
      tooltip: {
        backgroundColor: '#1e1f22',
        titleFont: { family: 'monospace' },
        bodyFont: { family: 'monospace' },
        borderColor: '#00d2ff',
        borderWidth: 1
      }
    },
  };

  return (
    <div className="w-full h-full flex flex-col items-center">
      {title && <span className="text-[10px] font-mono text-blue-400/70 mb-4 uppercase tracking-widest font-bold">{title}</span>}
      <div style={{ position: 'relative', height: '160px', width: '100%' }}>
        <Doughnut data={data} options={options} />
        
        {/* Central Text: Total de Viaturas */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-white text-2xl font-black font-mono leading-none">
                {dataPoints.reduce((a, b) => a + b, 0)}
            </span>
            <span className="text-[8px] text-blue-400/50 font-mono mt-1">UNIDADES</span>
        </div>
      </div>
    </div>
  );
};

export default StatusDoughnut;