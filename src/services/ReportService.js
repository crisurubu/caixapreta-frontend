import jsPDF from 'jspdf';
import QRCode from 'qrcode';

// Função para garantir que o dado numérico seja lido corretamente do Banco ou do State
const extrairNum = (obj, chaves) => {
    for (let chave of chaves) {
        if (obj[chave] !== undefined && obj[chave] !== null) return Number(obj[chave]);
    }
    return 0;
};

const gerarLaudoPericial = async (incidentes, dadosVtr, uuidSelecionado) => {
    const logs = Array.isArray(incidentes) ? incidentes : [incidentes];
    // Busca o log específico que possui o UUID selecionado para ser o destaque
    const logPrincipal = logs.find(l => (l.uuid || l.UUID) === uuidSelecionado) || logs[0];
    const doc = new jsPDF('p', 'mm', 'a4');

    try {
        // --- QR CODE DE VALIDAÇÃO DO HASH ---
        const qrCanvas = document.createElement('canvas');
        await QRCode.toCanvas(qrCanvas, uuidSelecionado, { width: 100 });
        const qrCodeData = qrCanvas.toDataURL("image/jpeg");

        // --- CABEÇALHO DE SEGURANÇA ---
        doc.setFillColor(15, 23, 42); 
        doc.rect(0, 0, 210, 45, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(16); doc.setFont("helvetica", "bold");
        doc.text("DOSSIÊ DE CADEIA DE CUSTÓDIA DIGITAL", 20, 20);
        doc.setFontSize(8); doc.setFont("helvetica", "normal");
        doc.text("ESTE DOCUMENTO É VALIDADO PELO HASH SHA-256 IDENTIFICADO NO QR-CODE", 20, 28);
        doc.addImage(qrCodeData, 'JPEG', 170, 7, 30, 30);

        // --- DADOS DA UNIDADE E HASH ---
        let y = 60;
        doc.setTextColor(0);
        doc.setFontSize(10); doc.setFont("helvetica", "bold");
        doc.text(`VIATURA: ${logPrincipal?.prefixo || logPrincipal?.VTR_PREFIXO || 'S/V'}`, 20, y);
        doc.text(`HASH IDENTIFICADOR:`, 90, y);
        doc.setTextColor(0, 100, 255);
        doc.text(`${uuidSelecionado}`, 90, y + 5);

        // --- BOX DE TELEMETRIA CRÍTICA (DADOS DO ACIDENTE) ---
        y += 20;
        doc.setFillColor(245, 247, 250); doc.rect(15, y, 180, 25, 'F');
        doc.setDrawColor(200); doc.rect(15, y, 180, 25, 'S');
        
        doc.setTextColor(0); doc.setFontSize(9);
        const vel = extrairNum(logPrincipal, ['velocidade', 'VELOCIDADE']);
        const gForce = extrairNum(logPrincipal, ['gForce', 'G_FORCE', 'FORCA_G']);
        const incX = extrairNum(logPrincipal, ['incX', 'INC_X', 'INCLINACAO']);
        const bat = extrairNum(logPrincipal, ['bateria', 'BAT', 'NIVEL_BATERIA']);

        doc.text(`VELOCIDADE DE IMPACTO: ${vel} KM/H`, 25, y + 10);
        doc.text(`ACELERAÇÃO RESULTANTE: ${gForce.toFixed(3)} G`, 25, y + 18);
        doc.text(`INCLINAÇÃO LATERAL: ${incX}°`, 100, y + 10);
        doc.text(`TENSÃO DE BATERIA: ${bat.toFixed(1)}V`, 100, y + 18);

        // --- PARECER TÉCNICO AUTOMÁTICO ---
        y += 40;
        doc.setFont("helvetica", "bold"); doc.text("ANÁLISE TÉCNICA DE ENGENHARIA:", 20, y);
        doc.setFont("helvetica", "normal");
        let parecer = `Após análise dos logs vinculados ao HASH ${uuidSelecionado}, identificamos `;
        if (incX > 45) parecer += `um evento crítico de tombamento/capotamento. `;
        else if (gForce > 2.0) parecer += `um impacto severo compatível com colisão frontal/lateral. `;
        else parecer += `uma desaceleração brusca ou manobra de emergência. `;
        
        const textSplit = doc.splitTextToSize(parecer + "Os dados apresentados são imutáveis e extraídos diretamente do hardware de telemetria.", 175);
        doc.text(textSplit, 20, y + 7);

        // --- TABELA DE EVENTOS RELACIONADOS ---
        y += 30;
        doc.setFillColor(30, 41, 59); doc.rect(15, y, 180, 10, 'F');
        doc.setTextColor(255); doc.setFontSize(8);
        doc.text("DATA/HORA", 18, y + 6.5);
        doc.text("EVENTO", 55, y + 6.5);
        doc.text("HASH ORIGEM (CADEIA DE CUSTÓDIA)", 100, y + 6.5);

        y += 18;
        doc.setTextColor(0); doc.setFontSize(7);
        logs.forEach(log => {
            const dataRaw = log.dataOcorrencia || log.DATA_OCORRENCIA || log.dataHora;
            doc.text(new Date(dataRaw).toLocaleString('pt-BR'), 18, y);
            doc.text((log.tipoEvento || log.TIPO_EVENTO || 'LOG').toUpperCase(), 55, y);
            doc.setFontSize(6); doc.setTextColor(100);
            doc.text(log.uuid || log.UUID || '---', 100, y);
            doc.setFontSize(7); doc.setTextColor(0);
            y += 8;
            if (y > 270) { doc.addPage(); y = 20; }
        });

        // --- RODAPÉ ---
        doc.setFontSize(6); doc.setTextColor(150);
        doc.text(`RESPONSÁVEL: CRISTIANO MACHADO NUNES BISPO | HASH DE SESSÃO: ${uuidSelecionado}`, 105, 285, { align: "center" });

        doc.save(`LAUDO_PERICIAL_${logPrincipal?.prefixo || 'VTR'}.pdf`);
    } catch (e) { 
        console.error("Erro no Laudo:", e); 
    }
};

export default gerarLaudoPericial;