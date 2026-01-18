import React from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const EventsBar = ({
  labels = [],
  dataPoints = [],
  // ATUALIZADO: Adicionada a 6ª cor (#EAB308) para o status de ANÁLISE
  colors = ['#A020F0', '#FF0000', '#00FF00', '#FF8C00', '#FFFF00', '#EAB308'],
  labelTitle = "Total"
}) => {
  // ... resto do código permanece igual
  const data = {
    labels: labels,
    datasets: [{
      label: labelTitle,
      data: dataPoints,
      backgroundColor: colors,
      borderRadius: 5,
      borderSkipped: false,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e1f22',
        titleFont: { family: 'monospace' },
        bodyFont: { family: 'monospace' },
        borderColor: '#323232',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#323232', drawBorder: false },
        ticks: {
          color: '#64748b',
          font: { size: 10, family: 'monospace' },
          stepSize: 1 // Garante apenas números inteiros no eixo vertical
        }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#94a3b8', font: { size: 10, family: 'monospace' } }
      }
    }
  };

  return (
    <div style={{ position: 'relative', height: '180px', width: '100%' }}>
      <Bar data={data} options={options} />
    </div>
  );
};

export default EventsBar;

/**
 * --- O QUE ESTE COMPONENTE FAZ ---
 * 1. QUANTIFICAÇÃO DE EVENTOS OPERACIONAIS: Transforma os dados estatísticos do backend (stats) em barras comparativas para análise rápida do volume de ocorrências.
 * 2. INTEGRIDADE DE ESCALA UNITÁRIA: Utiliza o 'stepSize: 1' para garantir que o eixo Y represente unidades inteiras (viaturas), eliminando confusão visual com decimais.
 * 3. IDENTIDADE VISUAL SINCRONIZADA: Mapeia dinamicamente as cores de segurança (Vermelho para Acidente, Roxo para Ocorrência) diretamente nos datasets do Chart.js.
 * 4. INTERFACE DE ALTO CONTRASTE (UI/UX): Adota fontes monoespaçadas e cores de grade suaves (#323232) para manter a estética de "Centro de Comando" sem poluição visual.
 * 5. FEEDBACK TÁTIL (TOOLTIP): Fornece detalhes precisos ao passar o mouse, formatados para leitura técnica rápida por parte do operador de monitoramento.
 */