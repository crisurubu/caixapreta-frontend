import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { createVehicleIcon } from './VehicleMarker';

// 🧭 COMPONENTE: Radar de Borda (O "Pulo do Gato")
const EdgeIndicators = ({ vehicles }) => {
  const map = useMap();
  const [indicators, setIndicators] = useState([]);

  useEffect(() => {
    const updateIndicators = () => {
      const bounds = map.getBounds();
      const newIndicators = vehicles.filter(v => {
        const lat = v.latitude || v.lat;
        const lng = v.longitude || v.lng;
        return lat && lng && !bounds.contains([lat, lng]); // Só pega quem está FORA da tela
      }).map(v => {
        const lat = v.latitude || v.lat;
        const lng = v.longitude || v.lng;
        
        // Lógica para projetar o ponto na borda da tela
        const center = map.getCenter();
        const iconPoint = map.latLngToContainerPoint([lat, lng]);
        const size = map.getSize();
        
        // Limita o ícone dentro das bordas da moldura (com respiro de 20px)
        const x = Math.max(20, Math.min(size.x - 20, iconPoint.x));
        const y = Math.max(20, Math.min(size.y - 20, iconPoint.y));
        
        return { ...v, edgeX: x, edgeY: y };
      });
      setIndicators(newIndicators);
    };

    map.on('move zoom', updateIndicators);
    updateIndicators();
    return () => map.off('move zoom', updateIndicators);
  }, [vehicles, map]);

  return (
    <div className="absolute inset-0 pointer-events-none z-[1000]">
      {indicators.map(v => (
        <div
          key={v.id}
          className="absolute flex items-center justify-center transition-all duration-300"
          style={{ left: v.edgeX, top: v.edgeY, transform: 'translate(-50%, -50%)' }}
        >
          {/* Indicador Visual na Borda */}
          <div className="flex flex-col items-center">
             <div className="w-4 h-4 rounded-full border-2 border-white shadow-lg animate-bounce" 
                  style={{ backgroundColor: v.corStatus || '#22C55E' }}></div>
             <span className="bg-black/80 text-white text-[7px] px-1 rounded font-bold uppercase">
               {v.prefixo}
             </span>
          </div>
        </div>
      ))}
    </div>
  );
};

const FleetMap = ({ vehicles = [] }) => {
  const defaultCenter = [-23.353389, -47.863854]; // Tatuí

  return (
    <div className="relative w-full h-full border border-slate-200 rounded-xl overflow-hidden shadow-inner">
      
      <MapContainer 
        center={defaultCenter} 
        zoom={13} 
        style={{ height: '100%', width: '100%' }}
      >
        {/* Mapa Padrão (Claro) */}
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {/* Radar de Borda: Mostra as VTRs que sumiram da tela */}
        <EdgeIndicators vehicles={vehicles} />

        {vehicles.map((vtr) => {
          const lat = vtr.latitude || vtr.lat;
          const lng = vtr.longitude || vtr.lng;
          if (!lat || !lng) return null;

          return (
            <Marker 
              key={vtr.id} 
              position={[lat, lng]} 
              icon={createVehicleIcon(vtr.corStatus || '#22C55E', vtr.inclinacao || 0)}
            >
              <Tooltip direction="top" offset={[0, -10]}>
                <div className="font-mono font-bold text-[10px]">
                  {vtr.prefixo} | {vtr.velocidade} km/h
                </div>
              </Tooltip>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default FleetMap;

// --- RESUMO DO FUNCIONAMENTO ---
/**
 * 1. INDICADORES DE BORDA (EdgeIndicators): Detecta via código quais viaturas estão fora do campo de visão atual do mapa e cria pequenos "balões" que ficam presos na moldura da tela, apontando a direção da unidade.
 * 2. MAPA PADRÃO RESTAURADO: Voltou para a camada do OpenStreetMap (Claro), garantindo a legibilidade das ruas e cidades conforme solicitado.
 * 3. LÓGICA DE CLAMPING: Os indicadores de borda calculam a posição do contêiner e limitam os ícones para que nunca saiam da área visível, funcionando como um radar de videogame.
 * 4. FEEDBACK DINÂMICO: Os balões na borda piscam e herdam a cor da regra de negócio (Verde para patrulha, Roxo para ocorrência), permitindo vigilância total mesmo em zoom alto.
 */