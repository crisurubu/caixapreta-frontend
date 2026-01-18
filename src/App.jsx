import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './routes';
import 'leaflet/dist/leaflet.css';

/**
 * --- DOCUMENTAÇÃO DO COMPONENTE APP ---
 * 1. O QUE ELE FAZ: É o componente raiz que inicializa o contexto de navegação.
 * 2. CORREÇÃO DO ERRO: Note que não chamamos o Sidebar aqui. O Sidebar será 
 * chamado dentro do MainLayout, que por sua vez está dentro de AppRoutes.
 * 3. HIERARQUIA: O BrowserRouter deve envolver TUDO que use navegação (links, hooks).
 */
function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;