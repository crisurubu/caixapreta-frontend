import React, { useState, useEffect } from 'react';
import api from '../services/api'; 

const TimelineStatus = ({ fase }) => {
    const etapas = [
        { id: 1, nome: 'Impacto', desc: 'Detectado' },
        { id: 2, nome: 'Bloqueio', desc: 'Ativo' },
        { id: 3, nome: 'Perícia', desc: 'Análise' },
        { id: 4, nome: 'Liberado', desc: 'Pronto' }
    ];

    return (
        <div className="flex items-center justify-between w-full px-2 mb-8 mt-2">
            {etapas.map((step, idx) => (
                <div key={step.id} className="flex flex-col items-center relative flex-1">
                    {idx !== 0 && (
                        <div className={`absolute right-[50%] top-3 w-full h-[2px] -z-10 ${fase >= step.id ? 'bg-yellow-600' : 'bg-gray-800'}`} />
                    )}
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        fase >= step.id ? 'bg-yellow-600 border-yellow-600' : 'bg-black border-gray-800'
                    }`}>
                        {fase > step.id ? <span className="text-black font-black text-[10px]">✓</span> : <div className="w-1.5 h-1.5 rounded-full bg-black" />}
                    </div>
                    <span className="text-[8px] font-bold mt-2 uppercase text-gray-400">{step.nome}</span>
                </div>
            ))}
        </div>
    );
};

const ModalDestrava = ({ viatura, incidente, onClose, onSucesso }) => {
    const [justificativa, setJustificativa] = useState('');
    const [carregando, setCarregando] = useState(false);
    const [uuidCarregado, setUuidCarregado] = useState(incidente?.uuid || '');

    // 🛡️ PROTEÇÃO 1: Se a 'viatura' for undefined, mostra um fallback em vez de quebrar
    if (!viatura) {
        return (
            <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[9999]">
                <div className="text-yellow-600 font-mono animate-pulse text-sm">
                    AGUARDANDO DADOS DA UNIDADE...
                </div>
            </div>
        );
    }

    useEffect(() => {
        const buscarUltimoAlarme = async () => {
            if (uuidCarregado || !viatura?.id) return;
            try {
                const response = await api.get(`/alarmes/viatura/${viatura.id}`);
                if (response.data?.length > 0) {
                    setUuidCarregado(response.data[0].uuid);
                }
            } catch (error) {
                console.error("Erro ao sincronizar UUID:", error);
            }
        };
        buscarUltimoAlarme();
    }, [viatura?.id, uuidCarregado]);

    const handleEnviar = async () => {
        if (!justificativa.trim()) return alert("Justificativa obrigatória.");
        setCarregando(true);
        
        try {
            await api.post('/viaturas/destrava/solicitar', {
                viaturaId: viatura.id,
                uuidAcidente: uuidCarregado || "TESTE-MANUAL",
                justificativa: justificativa
            });
            alert("Solicitação enviada!");
            onSucesso?.();
            onClose();
        } catch (error) {
            alert("Erro 403: Acesso negado.");
        } finally {
            setCarregando(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center z-[9999] p-4">
            <div className="bg-[#0a0a0a] border border-yellow-600/30 rounded max-w-md w-full overflow-hidden shadow-2xl">
                
                {/* Header com trava de segurança */}
                <div className="bg-yellow-600 p-3 flex justify-between items-center">
                    <span className="text-black font-black text-[10px] uppercase">Protocolo de Desbloqueio</span>
                    <button onClick={onClose} className="text-black font-bold text-lg">✕</button>
                </div>

                <div className="p-6">
                    <TimelineStatus fase={3} />

                    <div className="bg-gray-900/50 p-4 rounded border border-gray-800 mb-4">
                        <div className="flex justify-between items-end">
                            <div>
                                <p className="text-[8px] text-gray-500 uppercase">Viatura</p>
                                {/* 🛡️ PROTEÇÃO 2: Uso de Optional Chaining em tudo */}
                                <p className="text-white font-mono text-2xl font-black">
                                    {viatura?.prefixo || '---'}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-[8px] text-gray-500 uppercase">Estado</p>
                                <p className="text-red-500 font-bold text-xs uppercase italic">
                                    {viatura?.statusOperacional || 'SINISTRO'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <textarea
                        className="w-full bg-black border border-gray-800 rounded p-3 text-yellow-100 text-xs h-28 outline-none focus:border-yellow-600 transition-all"
                        placeholder="Justificativa da liberação..."
                        value={justificativa}
                        onChange={(e) => setJustificativa(e.target.value)}
                    />

                    <button 
                        onClick={handleEnviar}
                        disabled={carregando}
                        className={`w-full mt-6 py-4 rounded font-black uppercase text-[10px] tracking-widest ${
                            carregando ? 'bg-gray-800 text-gray-500' : 'bg-yellow-600 text-black hover:bg-yellow-500'
                        }`}
                    >
                        {carregando ? 'A processar...' : 'Confirmar Destrava'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ModalDestrava;