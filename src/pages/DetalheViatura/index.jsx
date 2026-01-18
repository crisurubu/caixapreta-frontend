import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from "../../services/api";

// IMPORTAÇÃO DOS SERVIÇOS DE LAUDO
import { gerarLaudoIndividual, gerarLaudoConsolidado } from '../../services/ReportService';

// Componentes do ecossistema
import FleetMap from '../../components/charts/FleetMap.jsx';
import HeaderDet from '../../components/HeaderDet.jsx';
import TabelaAlarmes from '../../components/TabelaAlarme.jsx';
import CardTelemetria from '../../components/CardTelemetria.jsx';
import GraficoAcel from '../../components/GraficoAcel.jsx';
import ModalDestrava from '../../components/ModalDestrava'; // INJEÇÃO SEGURA

const DetalheViatura = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [vtr, setVtr] = useState(null);
    const [logs, setLogs] = useState([]);
    const [historicoG, setHistoricoG] = useState([]);
    const [carregando, setCarregando] = useState(true);

    // CONTROLE DE GERAÇÃO DE PDF
    const [gerandoPDF, setGerandoPDF] = useState(false);

    // CONTROLE DE DESTRAVAMENTO
    const [modalAberto, setModalAberto] = useState(false); // INJEÇÃO SEGURA

   

    const CORES = {
        VERMELHO: '#ef4444',
        LARANJA: '#f97316',
        VERDE: '#22c55e',
        ROXO: '#a855f7',
        ESMERALDA: '#10b981',
        AMARELO: '#eab308' // ADICIONADO: Cor para análise
    };

   const processarEstilo = (dados) => {
        const statusPrincipal = dados.statusOperacional?.toUpperCase() || "PATRULHANDO";
        const modoSirene = dados.statusSirene?.toUpperCase() || "OFF";
        
        let cor = CORES.VERDE;

        // 1. ESTADO CRÍTICO (VERMELHO)
        if (statusPrincipal === "TOMBAMENTO" || statusPrincipal === "ACIDENTE") {
            cor = CORES.VERMELHO;
        } 
        // 2. ESTADO DE TRANSIÇÃO/OFICINA (AMARELO)
        // Adicionamos "MANUTENCAO" e "LIBERADO_PARA_SAIDA" para garantir o visual de alerta preventivo
        else if (
            statusPrincipal === "EM ANÁLISE" || 
            statusPrincipal === "EM_ANALISE" || 
            statusPrincipal === "MANUTENCAO" || 
            statusPrincipal === "LIBERADO_PARA_SAIDA"
        ) {
            cor = CORES.AMARELO; 
        } 
        // 3. ESTADO DE ABORDAGEM (LARANJA)
        else if (statusPrincipal === "ABORDAGEM" || modoSirene === "ABORDAGEM") {
            cor = CORES.LARANJA;
        } 
        // 4. ESTADO DE EMERGÊNCIA (ROXO)
        else if (modoSirene === "EMERGENCIA") {
            cor = CORES.ROXO;
        }
        
        return { cor, statusPrincipal, modoSirene };
    };
    // --- FUNÇÃO DE GERAÇÃO DE LAUDO (PONTE DE COMUNICAÇÃO) ---
    const handleGerarLaudo = async (payload, tipo) => {
        if (gerandoPDF) return;
        setGerandoPDF(true);
        
        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            if (tipo === 'INDIVIDUAL') {
                await gerarLaudoIndividual(payload, vtr);
            } else if (tipo === 'CONSOLIDADO') {
                await gerarLaudoConsolidado(payload, vtr);
            }
        } catch (error) {
            console.error(`Erro na geração do PDF ${tipo}:`, error);
            alert("Falha ao gerar laudo.");
        } finally {
            setGerandoPDF(false);
        }
    };

    const buscarDados = async () => {
        try {
            const [resAlarmes, resPainel] = await Promise.all([
                api.get(`/alarmes/viatura/${id}`),
                api.get(`/viaturas/painel`)
            ]);

            if (resAlarmes.data) setLogs(resAlarmes.data);

            if (resPainel.data) {
                const dados = resPainel.data.find(v => v.id.toString() === id.toString());
                if (dados) {
                    const estilo = processarEstilo(dados);
                    setVtr({ ...dados, ...estilo });
                    setHistoricoG(prev => {
                        const novoPonto = {
                            g: dados.forcaG || 0,
                            time: new Date().toLocaleTimeString('pt-BR')
                        };
                        return [...prev, novoPonto].slice(-20);
                    });
                }
            }
            setCarregando(false);
        } catch (err) {
            console.error("Erro na telemetria:", err);
            setCarregando(false);
        }
    };

    useEffect(() => {
        buscarDados();
        const interval = setInterval(buscarDados, 3000);
        return () => clearInterval(interval);
    }, [id]);

    if (carregando || !vtr) {
        return (
            <div className="h-screen bg-[#0f1115] flex items-center justify-center text-slate-500 font-mono italic">
                SINCRONIZANDO TELEMETRIA...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0f1115] text-slate-200">
            <HeaderDet
                id={vtr.prefixo}
                status={vtr.statusPrincipal}
                corStatus={vtr.cor}
                onBack={() => navigate(-1)}
            />

            <main className="p-4 space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div 
                        className="lg:col-span-8 h-[450px] rounded-xl overflow-hidden relative shadow-2xl mapa-container"
                        style={{ backgroundColor: '#161b22', border: '1px solid #30363d' }}
                    >
                        {gerandoPDF && (
                            <div className="absolute inset-0 z-[2000] bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center">
                                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                                <div className="text-blue-400 font-mono text-xs animate-pulse font-bold tracking-widest uppercase">
                                    [ Capturando Evidências para Laudo ]
                                </div>
                            </div>
                        )}

                        <div className="absolute bottom-4 left-4 z-[1000] pointer-events-none">
                            <div className="backdrop-blur-md p-3 rounded-lg shadow-2xl" style={{ backgroundColor: 'rgba(13, 17, 23, 0.85)', border: '1px solid #30363d' }}>
                                <div className="flex flex-col gap-1 font-mono">
                                    <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest border-b border-[#30363d] pb-1 mb-1">Localização_GPS</span>
                                    <div className="flex gap-4">
                                        <div className="flex flex-col">
                                            <span className="text-[7px] text-slate-500 uppercase">Lat</span>
                                            <span className="text-[11px] text-emerald-400 font-bold">{vtr.lat?.toFixed(6)}</span>
                                        </div>
                                        <div className="flex flex-col border-l border-[#30363d] pl-3">
                                            <span className="text-[7px] text-slate-500 uppercase">Lng</span>
                                            <span className="text-[11px] text-emerald-400 font-bold">{vtr.lng?.toFixed(6)}</span>
                                        </div>
                                    </div>
                                    <div className="text-[10px] text-slate-300 truncate max-w-[200px]">{vtr.endereco || "S/ ENDERECO"}</div>
                                </div>
                            </div>
                        </div>

                        <FleetMap vehicles={[vtr]} />
                    </div>

                    <aside className="lg:col-span-4 space-y-4">
                        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 shadow-lg">
                            <GraficoAcel data={historicoG} corStatus={vtr.cor} />
                        </div>
                        <CardTelemetria
                            bateria={vtr.nivelBateria}
                            gpsStatus={vtr.gpsValido ? "OK" : "FAIL"}
                            status={vtr.statusPrincipal}
                            inclinacao={vtr.incX}
                            alerta={vtr.alertaAdicional}
                        />

                        {/* SEÇÃO DE DESTRAVAMENTO - ADICIONADO COM CUIDADO */}
                        {(vtr.statusPrincipal === "ACIDENTE" || vtr.statusPrincipal === "TOMBAMENTO") && (
                            <div className="bg-[#161b22] border border-red-500/30 rounded-xl p-4 font-mono shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                                <p className="text-[9px] text-red-500 font-bold uppercase mb-3 tracking-tighter animate-pulse">
                                    ⚠️ Bloqueio de Segurança Ativo
                                </p>
                                <button 
                                    onClick={() => setModalAberto(true)}
                                    className="w-full bg-yellow-600 hover:bg-yellow-500 text-black font-black py-2 rounded text-[10px] uppercase transition-all active:scale-95"
                                >
                                    Solicitar Liberação Pericial
                                </button>
                            </div>
                        )}

                        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 font-mono">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-[#0d1117] p-2 rounded border border-[#30363d]">
                                    <p className="text-[8px] text-slate-500 uppercase">Total_KM</p>
                                    <p className="text-lg font-black text-white">{vtr.odometroTotal?.toFixed(0)}</p>
                                </div>
                                <div className="bg-[#0d1117] p-2 rounded border border-[#30363d]">
                                    <p className="text-[8px] text-slate-500 uppercase">Impacto_G</p>
                                    <p className={`text-lg font-black ${vtr.forcaG > 2.0 ? 'text-red-500 animate-pulse' : 'text-emerald-400'}`}>
                                        {vtr.forcaG?.toFixed(2)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>

                <div className="w-full bg-[#161b22] border border-[#30363d] rounded-xl shadow-xl overflow-hidden">
                    <TabelaAlarmes 
                        logs={logs} 
                        onGerarLaudo={handleGerarLaudo} 
                    />
                </div>
            </main>

            {/* MODAL DE DESTRAVAMENTO - RENDERIZAÇÃO CONDICIONAL */}
            {modalAberto && (
                <ModalDestrava 
                    viatura={vtr} 
                    onClose={() => setModalAberto(false)} 
                    onSucesso={() => {
                        buscarDados(); // Atualiza os dados imediatamente após o sucesso
                    }} 
                />
            )}
        </div>
    );
};

export default DetalheViatura;

/**
 * --- O QUE ESTE CÓDIGO FAZ (RESUMO) ---
 * 1. INTEGRAÇÃO DE DESTRAVA PERICIAL: Adiciona o fluxo de desbloqueio diretamente na tela de detalhes, permitindo que o operador atue sem sair da análise de telemetria.
 * 2. GATILHO POR STATUS CRÍTICO: O botão de liberação técnica só é renderizado quando a viatura possui status "ACIDENTE" ou "TOMBAMENTO", evitando comandos indevidos.
 * 3. PRESERVAÇÃO DE LAYOUT E FUNÇÕES: Mantém intactos todos os sistemas de monitoramento (HUD, Gráficos, Mapas) e a ponte de geração de PDFs (Laudos Individuais e Consolidados).
 * 4. ATUALIZAÇÃO REATIVA: Ao confirmar o destravamento no Modal, a função buscarDados é invocada, garantindo que o status mude para "EM_ANALISE" e a cor do Header mude instantaneamente.
 */