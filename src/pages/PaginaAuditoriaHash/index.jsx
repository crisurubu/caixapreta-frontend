import React, { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { ShieldCheck, ShieldAlert, Fingerprint, FileSearch, Database, XCircle } from 'lucide-react';
import api from "../../services/api";

import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const ValidadorPro = () => {
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(false);
    const [dadosConfrontados, setDadosConfrontados] = useState(null);
    const [erroTecnico, setErroTecnico] = useState(null);

    const extrairEValidar = async (file) => {
        if (!file) return;

        setLoading(true);
        setStatus(null);
        setErroTecnico(null);

        try {
            // 1. Decodificação do PDF
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

            let texto = "";
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const content = await page.getTextContent();
                texto += content.items.map(item => item.str).join(" ");
            }

            // 2. Captura Forense
            // Este regex aceita "CUSTODIA DIGITAL:", "CUSTÓDIA DIGITAL:" ou apenas "HASH:"
            const regexHash = /(?:CUST[ÓO]DIA\s+DIGITAL|HASH):\s*([A-F0-9]{64})/i;
           const regexG = /(?:FORÇA\s+G|G):\s*([\d.]+)/i;

            const matchHash = texto.match(regexHash);
            const matchG = texto.match(regexG);

            const hashNoPdf = matchHash ? matchHash[1].trim() : null;
            const gNoPdf = matchG ? matchG[1].trim() : null;

            if (!hashNoPdf) {
                setStatus('nao_encontrado');
                setLoading(false);
                return;
            }

            // 3. Consulta ao Backend
            const token = localStorage.getItem('token');
            const res = await api.get('/historico-vida', {
                headers: { Authorization: `Bearer ${token}` }
            });

            // 4. Cruzamento de Dados (CORREÇÃO AQUI)
            // No seu log, o campo é 'hashIntegridade'
            const registroOriginal = res.data.find(r =>
                r.hashIntegridade?.toLowerCase() === hashNoPdf.toLowerCase()
            );

            if (registroOriginal) {
                // Padronizamos para comparação (removendo o G e comparando números)
                const valorGBanco = parseFloat(registroOriginal.forcaG).toFixed(2);
                const valorGPdf = parseFloat(gNoPdf.replace('G', '')).toFixed(2);

                if (valorGPdf === valorGBanco) {
                    setStatus('valido');
                } else {
                    setStatus('adulterado');
                }
                setDadosConfrontados({
                    banco: registroOriginal,
                    pdf: { g: gNoPdf, hash: hashNoPdf }
                });
            } else {
                setStatus('nao_encontrado');
            }

        } catch (e) {
            console.error("Erro na validação:", e);
            setErroTecnico(e.response?.status === 403 ? "Acesso Negado (Verifique o Login)" : "Erro ao processar arquivo");
            setStatus('nao_encontrado');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] text-slate-300 p-6 font-mono selection:bg-blue-500/30">
            <div className="max-w-4xl mx-auto">

                {/* Cabeçalho */}
                <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-600/20 rounded">
                            <Fingerprint className="text-blue-500" size={24} />
                        </div>
                        <div>
                            <h1 className="text-xl font-black text-white uppercase italic tracking-tighter">
                                Audit_Protocol <span className="text-blue-500 underline">Integrity</span>
                            </h1>
                            <p className="text-[10px] text-slate-500 tracking-widest uppercase font-bold">Verificação de Autenticidade Digital</p>
                        </div>
                    </div>
                </div>

                {/* Dropzone */}
                <div
                    className={`relative border-2 border-dashed transition-all duration-500 rounded-xl p-16 text-center group cursor-pointer
                        ${loading ? 'border-blue-500 bg-blue-500/5' : 'border-white/10 hover:border-blue-500/50 bg-white/[0.02]'}
                        ${status === 'valido' ? 'border-emerald-500/40 bg-emerald-500/5' : ''}
                        ${status === 'adulterado' ? 'border-red-500/40 bg-red-500/5' : ''}`}
                    onClick={() => document.getElementById('fileIn').click()}
                >
                    <input id="fileIn" type="file" hidden accept=".pdf" onChange={(e) => extrairEValidar(e.target.files[0])} />

                    {loading && (
                        <div className="absolute inset-0 overflow-hidden rounded-xl">
                            <div className="w-full h-[2px] bg-blue-500 shadow-[0_0_15px_blue] absolute top-0 left-0 animate-[scan_2s_linear_infinite]" />
                        </div>
                    )}

                    <div className="flex flex-col items-center gap-4">
                        <FileSearch className={`${loading ? 'text-blue-500 animate-pulse' : 'text-slate-600'}`} size={48} />
                        <div className="space-y-1">
                            <h3 className="text-white font-bold uppercase tracking-tight">Carregar Laudo Pericial</h3>
                            <p className="text-xs text-slate-500 italic">O sistema irá confrontar o PDF com o Histórico de Vida</p>
                        </div>
                    </div>
                </div>

                {erroTecnico && (
                    <div className="mt-4 text-center text-red-400 text-xs animate-pulse">
                        ⚠️ {erroTecnico}
                    </div>
                )}

                {/* VÁLIDO */}
                {status === 'valido' && (
                    <div className="mt-10 p-8 bg-emerald-500/5 border-l-4 border-emerald-500 rounded-r-xl animate-in fade-in slide-in-from-left-2">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="bg-emerald-500 p-2 rounded-full text-black">
                                <ShieldCheck size={28} />
                            </div>
                            <h2 className="text-2xl font-black text-emerald-500 italic uppercase">Documento Original</h2>
                        </div>
                        <div className="grid grid-cols-2 gap-4 border-t border-emerald-500/20 pt-4 font-mono text-[10px]">
                            <div className="text-slate-400">HASH DE CUSTÓDIA: <span className="text-white block truncate uppercase">{dadosConfrontados.banco.hashIntegridade}</span></div>
                            <div className="text-slate-400">STATUS NO SERVIDOR: <span className="text-emerald-500 block font-bold text-xs uppercase">Integridade Confirmada</span></div>
                        </div>
                    </div>
                )}

                {/* ADULTERADO */}
                {status === 'adulterado' && (
                    <div className="mt-10 p-8 bg-red-500/5 border-l-4 border-red-500 rounded-r-xl">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="bg-red-500 p-2 rounded-full text-white">
                                <ShieldAlert size={28} />
                            </div>
                            <h2 className="text-2xl font-black text-red-500 italic uppercase underline decoration-double">Dados Adulterados</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 bg-black/40 border border-white/5 rounded">
                                <div className="text-[10px] text-slate-500 uppercase mb-2 italic">Capturado no PDF</div>
                                <div className="text-red-400 line-through font-bold text-lg">Impacto: {dadosConfrontados.pdf.g}</div>
                            </div>
                            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded">
                                <div className="text-[10px] text-emerald-500 uppercase mb-2 font-bold italic">Registro Real (Banco)</div>
                                <div className="text-emerald-500 font-black text-lg underline">Impacto: {dadosConfrontados.banco.forcaG}G</div>
                            </div>
                        </div>
                        <p className="mt-6 text-[10px] text-red-500/60 font-black uppercase text-center tracking-[0.2em]">⚠️ Este laudo foi modificado e não possui validade pericial.</p>
                    </div>
                )}

                {/* NÃO ENCONTRADO */}
                {status === 'nao_encontrado' && !erroTecnico && (
                    <div className="mt-10 p-6 bg-yellow-500/5 border border-yellow-500/20 rounded text-center">
                        <XCircle className="mx-auto text-yellow-600 mb-2" size={32} />
                        <h3 className="text-yellow-600 font-black uppercase tracking-widest">Assinatura Inválida</h3>
                        <p className="text-[10px] text-slate-500 mt-2">Este documento não possui registro no banco de dados da TÁTICO-10.</p>
                    </div>
                )}
            </div>

            <style>{`
                @keyframes scan {
                    0% { top: 0; }
                    100% { top: 100%; }
                }
            `}</style>
        </div>
    );
};

export default ValidadorPro;