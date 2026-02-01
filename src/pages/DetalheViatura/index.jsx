import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from "../../services/api";
import { gerarLaudoDetalheVtr } from '../../services/ReportAlarmeService';

// Componentes
import FleetMap from '../../components/charts/FleetMap.jsx';
import HeaderDet from '../../components/HeaderDet.jsx';
import TabelaAlarmes from '../../components/TabelaAlarme.jsx';
import CardTelemetria from '../../components/CardTelemetria.jsx';
import GraficoAcel from '../../components/GraficoAcel.jsx';
import ModalDestrava from '../../components/ModalDestrava';

const DetalheViatura = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [vtr, setVtr] = useState(null);
    const [logs, setLogs] = useState([]);
    const [historicoG, setHistoricoG] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [gerandoPDF, setGerandoPDF] = useState(false);
    const [incidenteParaDestrava, setIncidenteParaDestrava] = useState(null);
    const [historicoVida, setHistoricoVida] = useState([])

    const CORES = {
        VERMELHO: '#ff4444',
        LARANJA: '#ff9000',
        VERDE: '#00ff88',
        ROXO: '#bf5af2',
        AMARELO: '#ffd60a',
        CINZA: '#94a3b8' // Cor para o estado OFF
    };

    const processarEstilo = (dados) => {
        const status = dados.statusOperacional?.toUpperCase() || "OFF";
        const sirene = dados.statusSirene?.toUpperCase() || "OFF";
        const alerta = dados.alertaAdicional?.toUpperCase() || "";

        // 1. Prioridade Máxima: Se estiver OFF, a cor é CINZA independente de qualquer outra coisa
        if (status === "OFF" || status === "DESCONECTADO") {
            return { cor: CORES.CINZA, statusPrincipal: "SINAL PERDIDO", modoSirene: "OFF" };
        }

        let cor = CORES.VERDE;

        // 2. 🚨 EMERGÊNCIA (Vermelho)
        if (["ACIDENTE", "CAPOTAMENTO", "TOMBAMENTO"].includes(status) || alerta.includes("IMPACTO")) {
            cor = CORES.VERMELHO;
        }
        // 3. ⚠️ AUDITORIA / BLOQUEIO (Amarelo)
        else if (["EM_ANALISE", "MANUTENCAO", "LIBERADO_PARA_SAIDA"].includes(status)) {
            cor = CORES.AMARELO;
        }
        // 4. 🚔 OPERAÇÕES (Laranja/Roxo)
        else if (status === "ABORDAGEM" || sirene === "ABORDAGEM") {
            cor = CORES.LARANJA;
        }
        else if (sirene === "EMERGENCIA" || sirene === "ON") {
            cor = CORES.ROXO;
        }

        return { cor, statusPrincipal: status, modoSirene: sirene };
    };

    const buscarDados = async () => {
        try {
            const [resAlarmes, resPainel] = await Promise.all([
                api.get(`/alarmes/viatura/${id}`),
                api.get(`/viaturas/painel`),

            ]);

            try {
                const resHistorico = await api.get(`/historico-vida/viatura/${id}`);
                if (resHistorico.data) {
                    setHistoricoVida(resHistorico.data);

                }
            } catch (e) {

                setHistoricoVida([]); // Evita tela branca
            }

            const dados = resPainel.data?.find(v => v.id.toString() === id.toString());

            if (dados) {
                const estilo = processarEstilo(dados);
                setVtr({ ...dados, ...estilo, endereco: dados.endereco || "LOCALIZANDO..." });

                // Se estiver OFF, não alimentamos o gráfico para não criar "ruído"
                if (estilo.statusPrincipal !== "SINAL PERDIDO") {
                    setHistoricoG(prev => [...prev, { g: dados.forcaG || 0, time: new Date().toLocaleTimeString() }].slice(-20));
                }
            }
            if (resAlarmes.data) setLogs(resAlarmes.data);

            setCarregando(false);
        } catch (err) {
            setCarregando(false);
        }
    };

    const handleGerarLaudo = async (logsDoIncidente, viaturaObj, hashOficial) => {
        if (gerandoPDF) return;
        setGerandoPDF(true);

        try {
            // Pegamos o log principal (maior impacto) para o cabeçalho
            const alarmeAlvo = logsDoIncidente[0];

            const usuarioNome = localStorage.getItem("user_name") || "OPERADOR";
            let ipMaquina = "127.0.0.1";

            try {
                const ipRes = await fetch('https://api.ipify.org?format=json');
                const ipData = await ipRes.json();
                ipMaquina = ipData.ip;
            } catch (e) { console.warn("Usando IP local"); }

            // ✅ Usamos o hashOficial que a TabelaAlarmes passou para cá
            // Se por algum motivo não existir, usamos um fallback simples sem CryptoJS
            const hashFinal = hashOficial || `PENDENTE-${alarmeAlvo.uuid}`;

            const dadosAuditoria = { usuario: usuarioNome, ip: ipMaquina };

            // Unimos os dados para o serviço de PDF
            const alarmeCompleto = {
                ...alarmeAlvo,
                viatura: viaturaObj || vtr
            };

            // Chama o serviço de geração do PDF
            await gerarLaudoDetalheVtr(alarmeCompleto, hashFinal, dadosAuditoria);



        } catch (err) {
            console.error("Erro ao gerar PDF:", err);
        } finally {
            setGerandoPDF(false);
        }
    };
    useEffect(() => {
        buscarDados();
        const interval = setInterval(buscarDados, 3000);
        return () => clearInterval(interval);
    }, [id]);

    if (carregando || !vtr) return (
        <div className="h-screen bg-[#050505] flex items-center justify-center text-[#00ff88] font-mono tracking-[0.5em] animate-pulse">
            SINC_DATA_STREAM...
        </div>
    );

    const isOffline = vtr.statusPrincipal === "SINAL PERDIDO";

    return (
        <div className="min-h-screen bg-[#050505] text-slate-100 p-2 sm:p-4">
            <div className="mb-4 border-b border-white/5 pb-2">
                <HeaderDet id={vtr.prefixo} status={vtr.statusPrincipal} corStatus={vtr.cor} onBack={() => navigate(-1)} />
            </div>

            <main className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* ÁREA DO MAPA */}
                <div className="lg:col-span-8 group relative">
                    <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-white/20 z-20" />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-white/20 z-20" />

                    <div className={`h-[550px] rounded-sm overflow-hidden border border-white/10 bg-[#0a0a0a] relative shadow-inner transition-all duration-1000 ${isOffline ? 'grayscale opacity-50' : ''}`}>
                        <FleetMap vehicles={[{ ...vtr, corStatus: vtr.cor, inclinacao: vtr.incX }]} />

                        {/* HUD TÁTICO */}
                        <div className="absolute top-4 left-4 z-[1000]">
                            <div className="bg-black/90 backdrop-blur-xl border-l-4 p-4 shadow-[0_15px_35px_rgba(0,0,0,0.9)] rounded-r-sm"
                                style={{ borderColor: vtr.cor }}>
                                <div className="flex items-center gap-3 mb-2">
                                    <div className={`w-2 h-2 rounded-full ${!isOffline && 'animate-pulse'}`} style={{ backgroundColor: vtr.cor }} />
                                    <span className="text-[9px] font-mono text-white/40 uppercase tracking-[0.3em]">
                                        {isOffline ? 'OFFLINE_MODE' : 'Live_VTR_Monitor'}
                                    </span>
                                </div>

                                <div className="text-xl font-black tracking-tighter uppercase italic leading-tight"
                                    style={{ color: isOffline ? CORES.CINZA : (vtr.statusPrincipal === 'PATRULHANDO' ? '#FFFFFF' : vtr.cor) }}>
                                    {isOffline ? "COMUNICAÇÃO INTERROMPIDA" : vtr.endereco}
                                </div>

                                <div className="mt-4 flex gap-8 border-t border-white/10 pt-3">
                                    <div>
                                        <p className="text-[8px] text-white/30 uppercase font-bold">Vetor_Velocidade</p>
                                        <p className="font-mono text-2xl font-black italic tracking-tighter" style={{ color: vtr.cor }}>
                                            {isOffline ? "0" : vtr.velocidade} <span className="text-[10px]">KM/H</span>
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[8px] text-white/30 uppercase font-bold">Protocolo_Atual</p>
                                        <p className="font-mono text-sm font-bold tracking-widest text-white mt-1">
                                            {vtr.statusPrincipal}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {isOffline && (
                            <div className="absolute inset-0 z-[1500] bg-slate-900/20 pointer-events-none flex items-end p-10">
                                <div className="text-white/20 font-black text-6xl rotate-[-15deg] select-none">DATA_LOSS_DETECTED</div>
                            </div>
                        )}
                    </div>
                </div>

                {/* PAINEL LATERAL */}
                <aside className="lg:col-span-4 space-y-6">
                    <div className="bg-[#0a0a0a] border border-white/5 rounded-sm p-4 relative overflow-hidden group">
                        <h4 className="text-[10px] font-black text-white/40 uppercase mb-4 tracking-widest flex items-center gap-2">
                            <span className="w-1 h-3 bg-blue-600" /> Monitor_Inercial
                        </h4>
                        <GraficoAcel data={historicoG} corStatus={vtr.cor} />
                    </div>

                    <CardTelemetria
                        bateria={vtr.nivelBateria}
                        gpsStatus={isOffline ? "OFF" : (vtr.gpsValido ? "OK" : "FAIL")}
                        status={vtr.statusPrincipal}
                        inclinacao={vtr.incX}
                        alerta={vtr.alertaAdicional}
                        statusSirene={vtr.statusSirene}
                        velocidade={vtr.velocidade}
                        forcaG={vtr.forcaG}
                        kmDiario={vtr.kmDiario}
                        odometroTotal={vtr.odometroTotal}
                        isOffline={isOffline} // Passando flag de offline
                    />
                </aside>

                {/* TABELA */}
                <div className="lg:col-span-12 mt-4">
                    <div className="bg-[#0a0a0a] border border-white/5 rounded-sm overflow-hidden shadow-2xl">
                        <div className="bg-white/5 px-4 py-2 border-b border-white/5 flex items-center gap-2">
                            <div className="w-1 h-1 bg-red-500 rounded-full" />
                            <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Black_Box_Logs</span>
                        </div>
                        {/* Exemplo de correção na linha 245 */}
                        <TabelaAlarmes
                            logs={logs}
                            historicoVida={historicoVida} // ✅ Variável definida agora
                            viatura={vtr} // ✅ Corrigido de 'viatura' para 'vtr'
                            onGerarLaudo={handleGerarLaudo}
                            onAbrirDestrava={(incidente) => {
                                // ✅ Corrigido para a função correta
                                setIncidenteParaDestrava(incidente);
                            }}
                        />
                    </div>
                </div>
            </main>

            {incidenteParaDestrava && (
                <ModalDestrava
                    viatura={vtr}
                    incidente={incidenteParaDestrava}
                    onClose={() => setIncidenteParaDestrava(null)}
                    onSucesso={buscarDados}
                />
            )}
        </div>
    );
};

export default DetalheViatura;

// --- RESUMO DO CÓDIGO ---
/**
 * 1. CORREÇÃO DE STATUS OFF: Adicionada a cor CINZA (#94a3b8) e lógica de curto-circuito. Se o status for "OFF", ele ignora as outras regras e fica cinza.
 * 2. EFEITO VISUAL "SINAL PERDIDO": O mapa recebe um filtro grayscale e opacity quando a viatura perde o sinal, reforçando que o dado não é em tempo real.
 * 3. HUD DINÂMICO: O texto de endereço muda para "COMUNICAÇÃO INTERROMPIDA" no modo OFF, evitando confusão do perito.
 * 4. PROTEÇÃO DE DADOS: O gráfico de G-Force para de ser alimentado se a viatura estiver OFF para não criar linhas retas falsas no histórico.
 */