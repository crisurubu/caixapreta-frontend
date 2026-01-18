import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { createVehicleIcon } from './VehicleMarker';

const FleetMap = ({ vehicles = [] }) => {
  const defaultCenter = [-23.5505, -46.6333];

  const getCorPorStatus = (status) => {
    const s = status ? status.toUpperCase() : '';

    switch (s) {
      case 'ACIDENTE': 
        return '#FF0000'; // Vermelho
      case 'TOMBAMENTO': 
        return '#FF4500'; // Laranja avermelhado (Tombamento)
      case 'EMERGENCIA':
      case 'EM_OCORRENCIA': 
        return '#A020F0'; // Roxo
      case 'ABORDAGEM': 
        return '#FF8C00'; // Laranja
      case 'EM ANÁLISE':
      case 'EM_ANALISE':
        return '#eab308';
      case 'MANUTENCAO': 
        return '#FFFF00'; // Amarelo
      case 'PATRULHA':
      case 'PATRULHANDO': 
        return '#00FF00'; // Verde
      default: 
        return '#00FF00'; 
    }
  };

  return (
    <MapContainer 
      center={defaultCenter} 
      zoom={14} 
      style={{ height: '100%', width: '100%' }}
      zoomControl={false}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; OpenStreetMap contributors'
      />

      {vehicles.map((vtr) => {
        // 1. NORMALIZAÇÃO DE CAMPOS (Suporta DTO e Banco)
        const lat = vtr.latitude || vtr.lat;
        const lng = vtr.longitude || vtr.lng;
        const statusAtual = vtr.statusOperacional || vtr.status || 'PATRULHANDO';

        if (!lat || !lng) return null;

        // 2. LÓGICA DE ROTAÇÃO: Se o status for TOMBAMENTO, forçamos 180 graus
        // Caso contrário, usamos a inclinação do hardware ou 0.
        const anguloIcone = statusAtual.toUpperCase() === 'TOMBAMENTO' ? 180 : (vtr.inclinacao || 0);
        
        const corVtr = getCorPorStatus(statusAtual);

        return (
          <Marker 
            key={vtr.id || Math.random()} 
            position={[lat, lng]} 
            // 3. PASSA O ÂNGULO CALCULADO PARA A FÁBRICA DE ÍCONES
            icon={createVehicleIcon(corVtr, anguloIcone)}
          >
            <Tooltip direction="top" offset={[0, -20]} opacity={1}>
              <div className="font-mono text-[11px] bg-[#1e1f22] text-slate-300 p-2 rounded-md shadow-2xl border border-[#323232] min-w-[180px]">
                <div className="border-b border-blue-500/50 mb-2 pb-1 flex justify-between items-center">
                  <span className="font-bold text-blue-400">VTR_{vtr.prefixo || vtr.id}</span>
                  <span className="text-[9px] text-green-500 font-bold animate-pulse">LIVE</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col">
                    <span className="text-[8px] text-slate-500 uppercase">Velocidade</span>
                    <span className="text-white font-bold">{vtr.velocidade || 0} km/h</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[8px] text-slate-500 uppercase">Bateria</span>
                    <span className="text-white font-bold">{vtr.nivelBateria || vtr.bateria || 0}%</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[8px] text-slate-500 uppercase">Status</span>
                    <span style={{ color: corVtr }} className="font-black text-[9px]">{statusAtual}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[8px] text-slate-500 uppercase">Trava</span>
                    <span className={vtr.bloqueada ? "text-red-500 font-bold" : "text-green-500"}>
                        {vtr.bloqueada ? "BLOQUEADA" : "LIVRE"}
                    </span>
                  </div>
                </div>
                
                {vtr.alertaAdicional && (
                  <div className="mt-2 pt-1 border-t border-red-500/30 text-[9px] text-red-400 animate-bounce">
                    ⚠️ {vtr.alertaAdicional}
                  </div>
                )}
              </div>
            </Tooltip>

            <Popup minWidth={200}>
                <div className="text-[10px] font-mono p-1">
                  <strong className="text-blue-600">INFORMAÇÕES ADICIONAIS</strong><br/>
                  <strong>ID:</strong> {vtr.id}<br/>
                  <strong>Último Sinal:</strong> {vtr.ultimaAtualizacao ? new Date(vtr.ultimaAtualizacao).toLocaleTimeString() : 'N/A'}<br/>
                  <strong>Alertas:</strong> {vtr.alertaAdicional || 'Nenhum incidente adicional'}
                </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
};

export default FleetMap;