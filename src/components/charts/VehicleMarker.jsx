import L from 'leaflet';

/**
 * FABRICA DE ICONES DE VIATURA (VERSÃO ALTO CONTRASTE)
 * @param {string} color - Cor da regra de negócio
 * @param {number} inclinacao - Ângulo de inclinação do hardware
 */
export const createVehicleIcon = (color, inclinacao = 0) => {
  // Ajuste de contraste: se for amarelo ou mapa claro, borda preta é essencial
  const strokeColor = "#000000"; 
  
  const svgIcon = `
    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" 
         fill="${color}" stroke="${strokeColor}" stroke-width="2" 
         stroke-linecap="round" stroke-linejoin="round" 
         style="filter: drop-shadow(0px 2px 3px rgba(0,0,0,0.5));">
      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12.4V16c0 .6.4 1 1 1h2"/>
      <circle cx="7" cy="17" r="2" fill="${strokeColor}"/>
      <path d="M9 17h6"/>
      <circle cx="17" cy="17" r="2" fill="${strokeColor}"/>
    </svg>
  `;

  return new L.DivIcon({
    html: `
      <div style="
        transform: rotate(${inclinacao}deg); 
        transition: transform 0.5s ease-in-out;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        ${svgIcon}
      </div>`,
    className: 'vtr-custom-marker',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15]
  });
};

/**
 * --- O QUE ESTE CÓDIGO FAZ ---
 * 1. OTIMIZAÇÃO DE CONTRASTE: Troca o stroke branco por preto (#000000) e aumenta para 2px, garantindo que viaturas amarelas sejam visíveis em mapas claros.
 * 2. SUPORTE A TELEMETRIA: Adiciona o parâmetro 'inclinacao' para rotacionar o ícone via CSS transform, simulando o estado real do hardware.
 * 3. RENDERIZAÇÃO VETORIAL: Mantém o formato SVG para garantir nitidez em qualquer nível de zoom do Leaflet.
 */