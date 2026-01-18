import React from 'react';
import { Battery, Signal, Move3d, Gauge, AlertTriangle } from 'lucide-react';

const CardTelemetria = ({ bateria, gpsStatus, status, inclinacao, alerta }) => {
  
  // 1. SINCRONIA DE CORES (Atualizado com AMARELO)
  const CORES = {
    VERMELHO: '#ef4444',
    LARANJA: '#f97316',
    VERDE: '#22c55e',
    ROXO: '#a855f7',
    AMARELO: '#eab308' // Adicionado para análise
  };

  const statusUpper = status ? status.toUpperCase() : 'PATRULHANDO';
  const alertaBruto = alerta ? alerta.toUpperCase() : '';
  
 // ... dentro do seu CardTelemetria

  // Define a cor base do sistema atual
  let corDinamica = CORES.VERDE;
  
  if (statusUpper === 'TOMBAMENTO' || statusUpper === 'ACIDENTE') {
    corDinamica = CORES.VERMELHO;
  } 
  // ADICIONADO: MANUTENCAO agora também ativa o AMARELO
  else if (statusUpper === 'EM_ANALISE' || statusUpper === 'EM ANÁLISE' || statusUpper === 'MANUTENCAO') {
    corDinamica = CORES.AMARELO; 
  } 
  else if (statusUpper === 'ABORDAGEM') {
    corDinamica = CORES.LARANJA;
  } 
  else if (statusUpper === 'EMERGENCIA' || statusUpper === 'EM_OCORRENCIA') {
    corDinamica = CORES.ROXO;
  }
  
  // ... resto do código (sensores, isCapotado, etc) permanece igual

  const isCapotado = statusUpper === 'TOMBAMENTO' || Math.abs(inclinacao) > 60;
  const temAlertaVelocidade = alertaBruto.includes('VELOCIDADE');
  const temAlertaBateria = alertaBruto.includes('BATERIA') || bateria < 12;

  const sensores = [
    { 
      label: 'SISTEMA_ELÉTRICO', 
      valor: `${bateria || 0}V`, 
      icon: <Battery size={16} />, 
      critico: temAlertaBateria,
      corIcone: temAlertaBateria ? 'text-red-500 animate-pulse' : 'text-emerald-500'
    },
    { 
      label: 'SENSOR_INCLINAÇÃO', 
      valor: isCapotado ? 'PERIGO' : `${inclinacao || 0}°`, 
      icon: <Move3d size={16} />, 
      critico: isCapotado,
      corIcone: isCapotado ? 'text-red-600 animate-bounce' : 'text-slate-400'
    },
    { 
      label: 'REDE_TELEMETRIA', 
      valor: gpsStatus === 'OK' ? 'CONECTADO' : 'SEM_SINAL', 
      icon: <Signal size={16} />, 
      critico: gpsStatus !== 'OK',
      corIcone: gpsStatus === 'OK' ? 'text-blue-400' : 'text-red-400'
    },
    { 
      label: 'ALERTA_VELOCIDADE', 
      valor: temAlertaVelocidade ? 'EXCESSO' : 'NORMAL', 
      icon: <Gauge size={16} />, 
      critico: temAlertaVelocidade,
      corIcone: temAlertaVelocidade ? 'text-red-500 animate-pulse' : 'text-slate-500'
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {sensores.map((item, index) => (
        <div 
          key={index} 
          className={`
            p-3 rounded-xl flex flex-col items-center justify-center text-center transition-all duration-300 shadow-inner border
            ${item.critico ? 'bg-red-950/40 border-red-500/50' : 'bg-slate-900/50 border-[#30363d]'}
          `}
        >
          {/* Ícone com a cor dinâmica do VehicleCard ou Alerta */}
          <div className={`${item.corIcone} mb-1 opacity-90`}>
            {item.icon}
          </div>

          <span className="text-[7px] text-slate-500 font-black font-mono uppercase tracking-tighter">
            {item.label}
          </span>

          <span className={`text-[10px] font-black font-mono truncate w-full ${item.critico ? 'text-red-500' : 'text-slate-200'}`}>
            {item.valor}
          </span>

          {/* Pequena barra de progresso/status no rodapé do mini-card */}
          <div 
            className="w-8 h-[2px] mt-1.5 rounded-full opacity-50" 
            style={{ backgroundColor: item.critico ? '#ef4444' : corDinamica }}
          />
        </div>
      ))}
    </div>
  );
};

export default CardTelemetria;

/**
 * --- O QUE ESTE CÓDIGO FAZ (RESUMO) ---
 * 1. MANTÉM O DARK MODE: Preserva o fundo 'bg-slate-900/50' e bordas '#30363d' originais para total integração com o painel escuro.
 * 2. CORES DINÂMICAS: Os ícones e as barras de status agora utilizam a paleta do VehicleCard (Verde, Laranja, Roxo) para indicar o modo de operação.
 * 3. ALERTAS REATIVOS: Sensores individuais mudam para fundo 'red-950' e borda vermelha quando detectam perigo (Bateria < 12V ou Inclinação > 60°).
 * 4. ANIMAÇÕES: Mantém as animações de 'pulse' e 'bounce' em sensores críticos para atrair a atenção do operador.
 */