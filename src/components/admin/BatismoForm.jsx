import React from 'react';
import { ShieldCheck, Cpu } from 'lucide-react';

const BatismoForm = ({ selectedId, formData, onChange, onSubmit, loading }) => {
    return (
        <form onSubmit={onSubmit} className="bg-[#161b22] border border-[#30363d] p-8 rounded-2xl shadow-2xl relative">
            <div className="flex items-center gap-3 mb-8">
                <div className="bg-blue-600/20 p-2 rounded-lg">
                    <Cpu className="text-blue-500 w-6 h-6" />
                </div>
                <div>
                    <h2 className="text-lg font-black text-white uppercase tracking-tighter">Homologação de Ativo</h2>
                    <p className="text-[10px] text-blue-500 font-mono font-bold uppercase">Vinculando ao ID: {selectedId}</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
                <div className="col-span-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Prefixo (ID Painel)</label>
                    <input required name="prefixo" value={formData.prefixo} onChange={onChange}
                        className="w-full bg-[#0d1117] border border-[#30363d] p-3 rounded-xl mt-1 text-white focus:border-blue-500 outline-none" 
                        placeholder="Ex: VTR-01" />
                </div>
                <div className="col-span-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Placa Oficial</label>
                    <input required name="placa" value={formData.placa} onChange={onChange}
                        className="w-full bg-[#0d1117] border border-[#30363d] p-3 rounded-xl mt-1 text-white focus:border-blue-500 outline-none" 
                        placeholder="BRA2E19" />
                </div>
                <div className="col-span-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Número de Chassi</label>
                    <input required name="chassi" value={formData.chassi} onChange={onChange}
                        className="w-full bg-[#0d1117] border border-[#30363d] p-3 rounded-xl mt-1 text-white font-mono focus:border-blue-500 outline-none" 
                        placeholder="Identificador físico do veículo" />
                </div>
                <div className="col-span-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Modelo / Fabricante</label>
                    <input required name="modelo" value={formData.modelo} onChange={onChange}
                        className="w-full bg-[#0d1117] border border-[#30363d] p-3 rounded-xl mt-1 text-white focus:border-blue-500 outline-none" 
                        placeholder="Ex: Chevrolet Trailblazer" />
                </div>
            </div>

            <button type="submit" disabled={loading} className="w-full mt-8 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white font-black py-4 rounded-xl transition-all uppercase tracking-widest text-sm flex items-center justify-center gap-2">
                <ShieldCheck className="w-5 h-5" />
                {loading ? "Processando..." : "Finalizar e Ativar Unidade"}
            </button>
        </form>
    );
};

export default BatismoForm;