import jsPDF from 'jspdf';
import QRCode from 'qrcode';

const limpar = (txt) => txt ? txt.toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7E]/g, "").trim() : "";

const gerarTextoParecer = (log, vtr) => {
    const g = Number(log.gForce) || 0;
    const vel = Number(log.velocidade) || 0;
    const inc = Math.abs(Number(log.incX) || 0);
    const prefixo = vtr?.prefixo || "VEÍCULO";
    
    let analise = `ANÁLISE DE TELEMETRIA INDICA QUE A UNIDADE ${prefixo.toUpperCase()} TRAFEGAVA A ${vel} KM/H. `;

    if (inc > 45) {
        analise += `IDENTIFICADO EVENTO DE CAPOTAMENTO (INCLINAÇÃO DE ${inc}°). RISCO CRÍTICO À INTEGRIDADE ESTRUTURAL. `;
    } else if (g > 2.5) {
        analise += `O REGISTRO DE ${g.toFixed(2)}G CARACTERIZA UM IMPACTO DE ALTA GRAVIDADE, COMPATÍVEL COM COLISÃO SEVERA. `;
    } else if (g >= 1.5) {
        analise += `O REGISTRO DE ${g.toFixed(2)}G INDICA UM IMPACTO MODERADO, COMPATÍVEL COM CHOQUE CONTRA ANTEPARO OU COLISÃO LATERAL. `;
    } else {
        analise += `O REGISTRO DE ${g.toFixed(2)}G INDICA UM IMPACTO LEVE OU MANOBRA EVASIVA DE EMERGÊNCIA. `;
    }

    if (log.bateria < 11.8) analise += ` ALERTA: TENSÃO DA BATERIA BAIXA (${log.bateria}V).`;
    return analise;
};

// --- EXPORTAÇÃO 1: LAUDO INDIVIDUAL ---
export const gerarLaudoIndividual = async (log, vtr) => {
    const doc = new jsPDF('p', 'mm', 'a4');
    const prefixoVtr = vtr?.prefixo || "S-VTR";
    const agora = new Date().toLocaleString('pt-BR');

    try {
        const qrCanvas = document.createElement('canvas');
        await QRCode.toCanvas(qrCanvas, log.uuid || "VALIDADO", { width: 150 });
        const qrCodeData = qrCanvas.toDataURL("image/jpeg");

        const lat = log.latitude || 0;
        const lon = log.longitude || 0;
        const mapaUrl = `https://static-maps.yandex.ru/1.x/?lang=pt_BR&ll=${lon},${lat}&z=16&l=map&size=650,350&pt=${lon},${lat},pm2rdm`;

        // --- CABEÇALHO ---
        doc.setFillColor(13, 17, 23);
        doc.rect(0, 0, 210, 40, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(18);
        doc.text("LAUDO TÉCNICO PERICIAL", 20, 18);
        doc.setFontSize(8);
        doc.text("FLASH ENGENHARIA - TELEMETRIA AVANÇADA", 20, 25);
        doc.addImage(qrCodeData, 'JPEG', 175, 5, 25, 25);

        // --- 1. IDENTIFICAÇÃO ---
        let y = 55;
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(11);
        doc.text("1. IDENTIFICAÇÃO DO REGISTRO", 20, y);
        doc.line(20, y+2, 190, y+2);

        y += 10;
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(`VIATURA:`, 20, y);
        doc.setFont("helvetica", "normal");
        doc.text(prefixoVtr, 40, y);

        doc.setFont("helvetica", "bold");
        doc.text(`DATA DO EVENTO:`, 110, y);
        doc.setFont("helvetica", "normal");
        doc.text(new Date(log.dataHora).toLocaleString('pt-BR'), 145, y);

        y += 7;
        doc.setFont("helvetica", "bold");
        doc.text(`ID (UUID):`, 20, y);
        doc.setTextColor(0, 100, 255); // AZUL MANTIDO
        doc.setFont("helvetica", "normal");
        doc.text(log.uuid, 40, y);

        doc.setTextColor(0, 0, 0);
        doc.setFont("helvetica", "bold");
        doc.text(`TIPO EVENTO:`, 110, y);
        doc.setTextColor(200, 0, 0); // VERMELHO MANTIDO
        doc.text(limpar(log.tipoEvento).toUpperCase(), 140, y);

        // --- 2. TELEMETRIA ---
        y += 15;
        doc.setTextColor(0, 0, 0);
        doc.setFont("helvetica", "bold");
        doc.text("2. PARÂMETROS TÉCNICOS NO IMPACTO", 20, y);
        doc.line(20, y+2, 190, y+2);

        y += 8;
        doc.setFillColor(245, 247, 250);
        doc.rect(20, y, 170, 20, 'F');
        doc.setFontSize(9);
        doc.text(`VELOCIDADE: ${log.velocidade} KM/H`, 25, y+8);
        doc.text(`FORÇA G: ${Number(log.gForce).toFixed(3)} G`, 70, y+8);
        doc.text(`INCLINAÇÃO: ${log.incX || 0}°`, 120, y+8);
        doc.text(`BATERIA: ${log.bateria}V`, 155, y+8);

        // --- 3. PARECER TÉCNICO ---
        y += 35;
        doc.setFont("helvetica", "bold");
        doc.text("3. PARECER TÉCNICO (ANÁLISE DE ENGENHARIA)", 20, y);
        doc.line(20, y+2, 190, y+2);
        
        y += 10;
        doc.setFont("helvetica", "italic");
        doc.setFontSize(9);
        const parecerTexto = gerarTextoParecer(log, vtr);
        const parecerSplit = doc.splitTextToSize(parecerTexto, 170);
        doc.text(parecerSplit, 20, y, { lineHeightFactor: 1.5 });

        // --- 4. MAPA ---
        y += 30;
        doc.setFont("helvetica", "bold");
        doc.text("4. EVIDÊNCIA GEOGRÁFICA (GPS)", 20, y);
        doc.line(20, y+2, 190, y+2);
        doc.addImage(mapaUrl, 'JPEG', 20, y+8, 170, 80);

        // --- ASSINATURAS ---
        const signY = 265;
        doc.line(30, signY, 90, signY);
        doc.line(120, signY, 180, signY);
        doc.setFontSize(8);
        doc.text("RESPONSÁVEL TÉCNICO", 60, signY + 5, { align: "center" });
        doc.text("COORDENAÇÃO DE FROTA", 150, signY + 5, { align: "center" });

        // --- RODAPÉ ---
        doc.setFontSize(7);
        doc.setTextColor(120);
        doc.text(`SISTEMA DE MONITORAMENTO - CRISTIANO MACHADO NUNES BISPO - ENGENHEIRO DA COMPUTAÇÃO`, 105, 285, { align: "center" });
        doc.setFont("helvetica", "bold");
        doc.text(`LAUDO GERADO EM: ${agora}`, 105, 290, { align: "center" });

        doc.save(`LAUDO_${prefixoVtr}_${log.uuid.substring(0,8)}.pdf`);

    } catch (err) {
        console.error(err);
        alert("Erro ao gerar laudo.");
    }
};

// --- EXPORTAÇÃO 2: LAUDO CONSOLIDADO (CORRIGE A TELA BRANCA) ---
// --- LAUDO CONSOLIDADO (MELHORADO COM CORES E NOVAS COLUNAS) ---
// ... (mantenha a função gerarLaudoIndividual como está)

// --- LAUDO CONSOLIDADO COM UUID GIGANTE ---
// --- LAUDO CONSOLIDADO FINAL ---
export const gerarLaudoConsolidado = async (grupo, vtr) => {
    try {
        const doc = new jsPDF('p', 'mm', 'a4');
        const prefixoVtr = vtr?.prefixo || "S-VTR";
        const idVtr = prefixoVtr.startsWith("VTR") ? prefixoVtr : `VTR-${prefixoVtr}`;
        const agora = new Date().toLocaleString('pt-BR');
        
        // Ordenar e pegar dados extremos
        const eventos = [...grupo].sort((a, b) => new Date(a.dataHora) - new Date(b.dataHora));
        const maiorG = Math.max(...eventos.map(e => Number(e.gForce) || 0));
        const teveCapotamento = eventos.some(e => Math.abs(Number(e.incX) || 0) > 45);
        const ultima = eventos[eventos.length - 1];

        const qrCanvas = document.createElement('canvas');
        await QRCode.toCanvas(qrCanvas, `CONS_${idVtr}_${Date.now()}`, { width: 150 });
        const qrCodeData = qrCanvas.toDataURL("image/jpeg");

        const desenharEstrutura = (pag) => {
            doc.setFillColor(31, 41, 55); 
            doc.rect(0, 0, 210, 40, 'F');
            doc.setTextColor(255);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(16);
            doc.text("LAUDO PERICIAL CONSOLIDADO", 105, 18, { align: "center" });
            doc.addImage(qrCodeData, 'JPEG', 175, 5, 25, 25);
            
            doc.setTextColor(100);
            doc.setFontSize(7);
            doc.text(`SISTEMA DE MONITORAMENTO - CRISTIANO MACHADO NUNES BISPO | PÁGINA ${pag}`, 105, 290, { align: "center" });
        };

        let pag = 1;
        desenharEstrutura(pag);

        // 1. IDENTIFICAÇÃO
        doc.setTextColor(0); // PRETO
        doc.setFontSize(11);
        doc.text("1. IDENTIFICAÇÃO DA UNIDADE", 20, 50);
        doc.line(20, 52, 190, 52);
        doc.setFont("helvetica", "normal");
        doc.text(`VIATURA: ${idVtr} | TOTAL DE EVENTOS: ${eventos.length} | EMISSÃO: ${agora}`, 20, 60);

        // 2. TABELA CRONOLÓGICA
        doc.setFont("helvetica", "bold");
        doc.text("2. CRONOLOGIA DE TELEMETRIA", 20, 75);
        
        const cabecalho = (y) => {
            doc.setFillColor(240);
            doc.rect(10, y - 5, 190, 7, 'F');
            doc.setFontSize(7); doc.setTextColor(0);
            doc.text("HORA", 12, y); doc.text("EVENTO", 28, y); doc.text("VEL.", 55, y); 
            doc.text("G-FORCE", 68, y); doc.text("INC.", 82, y); doc.text("BAT.", 93, y);
            doc.text("UUID IDENTIFICADOR DO REGISTRO", 105, y);
            return y + 9;
        };

        let y = cabecalho(85);

        eventos.forEach((e) => {
            if (y > 270) { doc.addPage(); pag++; desenharEstrutura(pag); y = cabecalho(55); }
            doc.setFont("helvetica", "normal"); doc.setTextColor(0); doc.setFontSize(8);
            
            doc.text(new Date(e.dataHora).toLocaleTimeString('pt-BR'), 12, y);
            doc.text(limpar(e.tipoEvento).substring(0, 10).toUpperCase(), 28, y);
            doc.text(`${e.velocidade}`, 55, y);
            doc.text(`${Number(e.gForce).toFixed(2)}G`, 68, y);
            doc.text(`${e.incX || 0}°`, 82, y);
            doc.text(`${e.bateria}V`, 93, y);
            
            // UUID GIGANTE E AZUL
            doc.setTextColor(0, 50, 200);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10); // UUID BEM GRANDE
            doc.text(e.uuid || "N/A", 105, y);
            y += 10;
        });

        // 3. PARECER TÉCNICO (ANALÍTICO)
        if (y > 180) { doc.addPage(); pag++; desenharEstrutura(pag); y = 50; } else { y += 10; }
        
        doc.setTextColor(0);
        doc.setFontSize(11); doc.setFont("helvetica", "bold");
        doc.text("3. PARECER TÉCNICO ANALÍTICO", 20, y);
        doc.line(20, y+2, 190, y+2);
        
        doc.setFont("helvetica", "italic"); doc.setFontSize(9);
        let parecer = `O MAIOR IMPACTO REGISTRADO NESTA SESSÃO FOI DE ${maiorG.toFixed(2)}G. `;
        if (teveCapotamento) {
            parecer += `FOI DETECTADA UMA COLISÃO SEVERA SEGUIDA DE TOMBAMENTO/CAPOTAMENTO DA UNIDADE, CONFORME REGISTROS DE INCLINAÇÃO CRÍTICA. `;
        } else {
            parecer += `OS DADOS INDICAM UMA SÉRIE DE IMPACTOS SEM PERDA DE ESTABILIDADE VERTICAL (SEM TOMBAMENTO). `;
        }
        const pSplit = doc.splitTextToSize(parecer, 170);
        doc.text(pSplit, 20, y + 10);

        // 4. MAPA (PRETO)
        y += 35;
        doc.setFont("helvetica", "bold");
        doc.text("4. EVIDÊNCIA GEOGRÁFICA DO ÚLTIMO EVENTO", 20, y);
        doc.line(20, y+2, 190, y+2);
        const mapaUrl = `https://static-maps.yandex.ru/1.x/?lang=pt_BR&ll=${ultima.longitude},${ultima.latitude}&z=15&l=map&size=600,300&pt=${ultima.longitude},${ultima.latitude},pm2rdm`;
        doc.addImage(mapaUrl, 'JPEG', 20, y + 8, 170, 70);

        // ASSINATURAS (PRETO)
        const sY = 270;
        doc.setDrawColor(0);
        doc.line(35, sY, 90, sY); doc.text("RESPONSÁVEL TÉCNICO", 42, sY + 5);
        doc.line(120, sY, 175, sY); doc.text("COORDENAÇÃO DE FROTA", 125, sY + 5);

        doc.save(`CONSOLIDADO_${idVtr}.pdf`);
    } catch (err) { console.error(err); }
};

/**
 * --- O QUE ESTE CÓDIGO FAZ (RESUMO) ---
 * 1. LEITURA OTIMIZADA DO UUID: Maximiza o identificador para fonte 10pt em Negrito/Azul, eliminando qualquer dificuldade de leitura.
 * 2. LÓGICA DE PARECER TÉCNICO: Implementa análise automática que descreve se houve batida seguida de tombamento com base nos dados de G-Force e Inclinação.
 * 3. SOBRIEDADE TÉCNICA: Restabelece as cores pretas para títulos de seção, mapa e assinaturas, garantindo um visual de laudo pericial oficial.
 * 4. RASTREABILIDADE: Mantém a chancela de Cristiano Machado Nunes Bispo no rodapé de todas as páginas para conformidade de engenharia.
 */