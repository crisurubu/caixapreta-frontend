import React, { useState, useEffect } from 'react';
import axios from 'axios';

const LateLogEndereco = ({ lat, lng }) => {
  const [endereco, setEndereco] = useState('Localizando...');
  const GOOGLE_API_KEY = 'SUA_CHAVE_AQUI'; 

  useEffect(() => {
    const fetchEndereco = async () => {
      if (!lat || !lng) return;
      try {
        const response = await axios.get(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_API_KEY}`
        );
        if (response.data.results[0]) {
          const components = response.data.results[0].address_components;
          const rua = components.find(c => c.types.includes("route"))?.long_name || "Logradouro não identificado";
          const cep = components.find(c => c.types.includes("postal_code"))?.long_name || "";
          setEndereco(`${rua}${cep ? ` - ${cep}` : ''}`);
        } else {
          setEndereco('Endereço não disponível');
        }
      } catch (error) {
        setEndereco('Erro de geolocalização');
      }
    };
    fetchEndereco();
  }, [lat, lng]);

  return <span className="truncate block w-full">{endereco}</span>;
};

export default LateLogEndereco;