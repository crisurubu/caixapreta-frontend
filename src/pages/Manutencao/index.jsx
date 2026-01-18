import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import GestaoDestrava from '../../components/GestaoDestrava';

const Manutencao = () => {
    const [solicitacoes, setSolicitacoes] = useState([]);

    const carregarPendencias = async () => {
        try {
            const response = await api.get('/viaturas/destrava/pendentes');
            setSolicitacoes(response.data);
        } catch (error) {
            console.error("Erro ao carregar dados:", error);
        }
    };

    useEffect(() => {
        carregarPendencias();
        const timer = setInterval(carregarPendencias, 20000);
        return () => clearInterval(timer);
    }, []);

    const handleAprovar = async (sol) => {
        if (window.confirm(`Autorizar entrada da VTR ${sol.vtrPrefixo}?`)) {
            try {
                // AGORA: Enviamos um corpo vazio {}. 
                // O Backend vai ignorar o que vier aqui e pegar o usuário do Token JWT.
                await api.post(`/viaturas/destrava/aprovar/${sol.id}`, {});
                
                alert(`Viatura ${sol.vtrPrefixo} autorizada com sucesso!`);
                carregarPendencias(); // Recarrega a lista para sumir o que foi aprovado
            } catch (error) {
                console.error("Erro na aprovação:", error);
                alert("Erro ao processar: Verifique se você tem permissão de Administrador.");
            }
        }
    };

    return (
        <div style={{ padding: '30px', backgroundColor: '#0f172a', minHeight: '100vh' }}>
            <h1 style={{ color: 'white', marginBottom: '10px' }}>🛠️ Painel de Manutenção</h1>
            <p style={{ color: '#94a3b8', marginBottom: '30px' }}>Controle técnico e liberação de veículos sinistrados.</p>
            
            {/* Passamos os dados e a função via PROPS */}
            <GestaoDestrava solicitacoes={solicitacoes} onAprovar={handleAprovar} />
        </div>
    );
};

export default Manutencao;