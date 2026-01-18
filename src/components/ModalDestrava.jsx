import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ModalDestrava = ({ viatura, onClose, onSucesso }) => {
    const [justificativa, setJustificativa] = useState('');
    const [carregando, setCarregando] = useState(false);
    const [uuidCarregado, setUuidCarregado] = useState('');

    useEffect(() => {
        const buscarUltimoAlarme = async () => {
            try {
                // Para buscar o alarme, usamos o axios normal
                const response = await axios.get(`http://localhost:8080/api/alarmes/viatura/${viatura.id}`);
                if (response.data && response.data.length > 0) {
                    const ultimoUUID = response.data[0].uuid;
                    setUuidCarregado(ultimoUUID);
                    console.log("UUID LOCALIZADO:", ultimoUUID);
                }
            } catch (error) {
                console.error("Erro ao buscar UUID:", error);
            }
        };
        if (viatura?.id) buscarUltimoAlarme();
    }, [viatura]);

    const handleEnviar = async () => {
        setCarregando(true);
        
        // PEGA O TOKEN QUE ESTÁ NO NAVEGADOR
        const token = localStorage.getItem('token');

        const payload = {
            viaturaId: Number(viatura.id),
            prefixo: viatura.prefixo,
            uuidAcidente: uuidCarregado || "SEM-UUID-LOCALIZADO",
            justificativa: justificativa
            // Não enviamos mais usuarioId fixo, o Java vai ler do Token abaixo!
        };

        try {
            // ENVIAMOS COM O HEADER DE AUTORIZAÇÃO MANUALMENTE
            const response = await axios.post('http://localhost:8080/api/viaturas/destrava/solicitar', payload, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            alert("Sucesso: " + response.data);
            onSucesso();
            onClose();
        } catch (error) {
            console.error("ERRO NO BACKEND:", error.response?.data);
            alert("Erro ao gravar: " + (error.response?.data || "Verifique sua permissão"));
        } finally {
            setCarregando(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
            <div className="bg-[#111] border border-yellow-600 rounded shadow-[0_0_40px_rgba(0,0,0,0.7)] max-w-md w-full">
                
                <div className="bg-yellow-600 p-3 flex justify-between items-center">
                    <span className="text-black font-bold text-xs uppercase tracking-tighter">⚠️ Solicitação de Desbloqueio</span>
                    <button onClick={onClose} className="text-black font-black hover:opacity-50">X</button>
                </div>

                <div className="p-5">
                    <div className="bg-black border border-gray-800 p-3 mb-4 rounded">
                        <div className="flex justify-between text-[10px] text-gray-500 uppercase mb-1">
                            <span>Viatura Selecionada</span>
                            <span>Status Atual</span>
                        </div>
                        <div className="flex justify-between font-mono font-bold">
                            <span className="text-white text-lg">{viatura.prefixo}</span>
                            <span className="text-red-500 uppercase">{viatura.statusOperacional}</span>
                        </div>
                    </div>

                    <label className="text-[10px] text-gray-500 uppercase font-bold mb-2 block">
                        Justificativa Técnica (Obrigatório)
                    </label>
                    <textarea
                        className="w-full bg-black border border-gray-800 rounded p-3 text-green-500 font-mono text-xs focus:border-yellow-600 outline-none h-32 resize-none"
                        placeholder="Ex: Viatura liberada após perícia técnica no local..."
                        value={justificativa}
                        onChange={(e) => setJustificativa(e.target.value)}
                    />

                    <div className="flex flex-col gap-2 mt-5">
                        <button 
                            onClick={handleEnviar}
                            disabled={carregando}
                            className={`w-full py-3 rounded font-black uppercase text-sm transition-all ${
                                carregando 
                                ? 'bg-gray-800 text-gray-600' 
                                : 'bg-yellow-600 hover:bg-yellow-500 text-black active:scale-95'
                            }`}
                        >
                            {carregando ? 'PROCESSANDO...' : 'CONFIRMAR LIBERAÇÃO'}
                        </button>
                        
                        <button 
                            onClick={onClose}
                            className="w-full py-2 text-[10px] text-gray-600 hover:text-gray-300 uppercase font-bold transition-colors"
                        >
                            Cancelar Operação
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ModalDestrava;