import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

function ChangeView({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center[0] && center[1]) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

// Adicionamos 'corStatus' nas props para receber o valor do pai
const MapaCard = ({ latitude, longitude, status, inclinacao = 0, corStatus }) => {
  
  const statusAtual = status || 'PATRULHANDO';
  
  // Prioridade: Usa a cor que vem do pai (corStatus). 
  // Se não vier nada, ele usa a lógica interna de segurança.
  const corVtr = corStatus || (statusAtual.toUpperCase() === 'ABORDAGEM' ? '#f97316' : '#22c55e');
  
  const anguloFinal = statusAtual.toUpperCase() === 'TOMBAMENTO' ? 180 : (Number(inclinacao) || 0);

  const customIcon = useMemo(() => {
    // Usamos L.divIcon sem classes para evitar conflitos de CSS externo
    return L.divIcon({
      className: '', 
      html: `
        <div style="
          position: relative;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="
            position: absolute;
            width: 20px;
            height: 20px;
            background-color: ${corVtr};
            filter: blur(6px);
            opacity: 0.6;
            border-radius: 50%;
          "></div>

          <div style="
            transform: rotate(${anguloFinal}deg);
            transition: transform 0.4s ease-out;
            display: flex;
            z-index: 100;
          ">
            <svg width="28" height="28" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <rect x="7" y="3" width="10" height="18" rx="2" fill="${corVtr}" stroke="white" stroke-width="2"/>
              <rect x="9" y="1" width="6" height="3" rx="1" fill="${corVtr}" stroke="white" stroke-width="1.5"/>
              <rect x="8" y="7" width="8" height="2" fill="white" fill-opacity="0.5"/>
              ${corVtr === '#ef4444' ? `
                <circle cx="12" cy="12" r="3" fill="white">
                  <animate attributeName="opacity" values="1;0;1" dur="0.4s" repeatCount="indefinite" />
                </circle>` : ''}
            </svg>
          </div>
        </div>`,
      iconSize: [40, 40],
      iconAnchor: [20, 20] // Centraliza o ícone exatamente na coordenada
    });
  }, [corVtr, anguloFinal]);

  if (!latitude || !longitude) return <div className="bg-slate-100 h-full w-full animate-pulse" />;

  const position = [latitude, longitude];

  return (
    <div className="w-full h-full relative">
      <MapContainer 
        center={position} 
        zoom={16} 
        zoomControl={false} 
        dragging={false} 
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <ChangeView center={position} />
        <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
        <Marker position={position} icon={customIcon} />
      </MapContainer>
    </div>
  );
};

export default MapaCard;

/**
 * --- O QUE ESTE CÓDIGO FAZ ---
 * 1. SINCRONIA DE CORES: Agora o ícone (SVG) utiliza a variável corVtr, que muda para Laranja ou Vermelho conforme o status.
 * 2. EFEITO VISUAL: O brilho (glow) atrás do carrinho também assume a cor do status, facilitando a visualização rápida.
 * 3. ROTAÇÃO DINÂMICA: Mantém a lógica de rotação para casos de inclinação ou tombamento.
 */