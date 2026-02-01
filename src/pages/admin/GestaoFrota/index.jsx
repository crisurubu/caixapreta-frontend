import React, { useState, useEffect } from 'react';
import api from "../../../services/api";

// Componentes Modulares
import HardwareRadarCard from '../../../components/admin/HardwareRadarCard';
import BatismoForm from '../../../components/admin/BatismoForm';

// Ícones
import { Activity, LayoutGrid, RadioTower } from 'lucide-react';

const GestaoFrota = () => {
    const [pendentes, setPendentes] = useState([]);
    const [selecionada, setSelecionada] = useState(null);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        prefixo: '',
        placa: '',
        chassi: '',
        modelo: ''
    });

    // Hook de Monitoramento: Busca hardwares que enviaram sinal mas não possuem cadastro
    useEffect(() => {
        const fetchPendentes = async () => {
            try {
                const res = await api.get('/viaturas/pendentes');
                setPendentes(res.data);
            } catch (err) {
                console.error("Erro ao sincronizar radar:", err);
            }
        };

        fetchPendentes();
        const interval = setInterval(fetchPendentes, 5000); // Polling de 5 segundos
        return () => clearInterval(interval);
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

   const handleAtivar = async (e) => {
    e.preventDefault();
    if (!selecionada) return; // Segurança
    
    setLoading(true);
    try {
        // Usamos o ID que está guardado no estado 'selecionada'
        await api.put(`/admin/viaturas/${selecionada.vtrId}`, formData);

        alert("VÍNCULO DE HARDWARE REALIZADO COM SUCESSO!");

        // Limpa a tela para a próxima homologação
        setSelecionada(null);
        setFormData({ prefixo: '', placa: '', chassi: '', modelo: '' });
        
        // Opcional: recarregar a lista imediatamente
        const res = await api.get('/viaturas/pendentes');
        setPendentes(res.data);
    } catch (err) {
        alert("Falha na homologação: Verifique se os dados já constam no sistema.");
    } finally {
        setLoading(false);
    }
};

    return (
        <div className="min-h-screen bg-[#0f1115] p-4 lg:p-10 text-slate-200">
            <div className="max-w-[1400px] mx-auto">

                {/* HEADER TÁTICO */}
                <header className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-blue-500 mb-1">
                            <RadioTower className="w-5 h-5 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em]">System_Discovery_Module</span>
                        </div>
                        <h1 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">
                            Gestão de Frota <span className="text-blue-600">v2.0</span>
                        </h1>
                    </div>

                    <div className="flex items-center gap-6 bg-[#161b22] border border-[#30363d] p-4 rounded-2xl shadow-inner">
                        <div className="text-right">
                            <p className="text-[10px] font-bold text-slate-500 uppercase">Hardware_Buffer</p>
                            <p className="text-xl font-black text-white leading-none">{pendentes.length}</p>
                        </div>
                        <div className="w-[1px] h-8 bg-[#30363d]" />
                        <LayoutGrid className="text-slate-500 w-6 h-6" />
                    </div>
                </header>

                <div className="grid grid-cols-12 gap-8 lg:gap-12">

                    {/* COLUNA: RADAR (LISTA DE PENDENTES) */}
                    <aside className="col-span-12 lg:col-span-4 xl:col-span-3 space-y-4">
                        <div className="flex items-center justify-between px-1">
                            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Activity className="w-3 h-3" /> Dispositivos Online
                            </h3>
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
                        </div>

                        <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                            {pendentes.map(p => (
                                <HardwareRadarCard
                                    key={p.vtrId}
                                    device={p}
                                    isSelected={selecionada?.vtrId === p.vtrId}
                                    onSelect={setSelecionada}
                                />
                            ))}

                            {pendentes.length === 0 && (
                                <div className="p-12 border-2 border-dashed border-[#30363d] rounded-3xl flex flex-col items-center justify-center text-center opacity-40">
                                    <RadioTower className="w-12 h-12 mb-4 text-slate-700" />
                                    <p className="text-[10px] font-black uppercase tracking-tighter leading-tight">
                                        Nenhum sinal detectado<br />pelo gateway
                                    </p>
                                </div>
                            )}
                        </div>
                    </aside>

                    {/* COLUNA: FORMULÁRIO DE COMISSIONAMENTO */}
                    <main className="col-span-12 lg:col-span-8 xl:col-span-9">
                        {selecionada ? (
                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <BatismoForm
                                    selectedId={selecionada.vtrId}
                                    formData={formData}
                                    onChange={handleChange}
                                    onSubmit={handleAtivar}
                                    loading={loading}
                                />
                            </div>
                        ) : (
                            <div className="h-full min-h-[500px] border-2 border-dashed border-[#30363d] rounded-[2.5rem] flex flex-col items-center justify-center text-slate-700 bg-[#161b22]/30">
                                <Activity className="w-20 h-20 mb-6 opacity-5" />
                                <div className="text-center space-y-2">
                                    <p className="text-sm font-black uppercase tracking-[0.2em] opacity-30">Selecione um Hardware no Radar</p>
                                    <p className="text-[10px] font-bold uppercase opacity-20 tracking-tighter italic">Para iniciar o processo de batismo e ativação</p>
                                </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default GestaoFrota;