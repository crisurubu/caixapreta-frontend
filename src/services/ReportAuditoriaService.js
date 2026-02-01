import jsPDF from 'jspdf';
import QRCode from 'qrcode';

export const gerarLaudoAuditoria = async (logs, vtr, uuidSessao) => {
    const doc = new jsPDF('p', 'mm', 'a4');
    
    const primeiroLog = logs[0] || {};
    // Busca robusta para campos do banco ou objeto
    const uuidOrigemPrincipal = primeiroLog.UUID_EVENTO_ORIGEM || primeiroLog.uuid_evento_origem || primeiroLog.uuidEventoOrigem || "NÃO LOCALIZADO";
    const prefixoVtr = vtr?.prefixo || primeiroLog.VTR_PREFIXO || primeiroLog.vtr_prefixo || "S/V";

    try {
        const qrCanvas = document.createElement('canvas');
        await QRCode.toCanvas(qrCanvas, `https://valida.sistema.com/${uuidSessao}`, { width: 100 });
        const qrCodeData = qrCanvas.toDataURL("image/jpeg");

        const desenharBase = (pag) => {
            doc.setFillColor(15, 23, 42); doc.rect(0, 0, 210, 35, 'F');
            doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(14);
            doc.text("LAUDO TÉCNICO DE AUDITORIA DIGITAL", 20, 15);
            
            doc.setFontSize(8); doc.setFont("helvetica", "normal");
            doc.text(`CADEIA DE CUSTÓDIA | VIATURA: ${prefixoVtr}`, 20, 22);
            doc.setFont("helvetica", "bold");
            doc.text(`UUID DE ORIGEM DO PROCESSO: ${uuidOrigemPrincipal}`, 20, 28);
            
            doc.addImage(qrCodeData, 'JPEG', 175, 2, 30, 30);
            
            // Rodapé
            doc.setFillColor(245, 247, 250); doc.rect(0, 280, 210, 17, 'F');
            doc.setFontSize(7); doc.setTextColor(50); doc.setFont("helvetica", "bold");
            doc.text(`RASTREABILIDADE (ORIGEM): ${uuidOrigemPrincipal}`, 105, 286, { align: 'center' });
            doc.setFont("helvetica", "normal");
            doc.text(`SESSÃO ID: ${uuidSessao} | PÁGINA ${pag}`, 105, 292, { align: 'center' });
        };

        desenharBase(1);
        let y = 45;

        // --- SEÇÃO 1: EVIDÊNCIAS DE HARDWARE ---
        const eventosCriticos = logs.filter(l => (l.TIPO_EVENTO || l.tipoEvento) === "TOMBAMENTO");
        
        eventosCriticos.forEach((mestre, index) => {
            if (y > 185) { doc.addPage(); desenharBase(doc.internal.getNumberOfPages()); y = 45; }

            doc.setDrawColor(200); doc.setFillColor(252, 252, 252);
            doc.roundedRect(15, y, 180, 52, 1, 1, 'FD');
            
            doc.setTextColor(180, 0, 0); doc.setFontSize(10); doc.setFont("helvetica", "bold");
            doc.text(`EVIDÊNCIA PERICIAL #0${index + 1} - TOMBAMENTO`, 20, y + 8);
            
            doc.setTextColor(0); doc.setFontSize(8); doc.setFont("helvetica", "normal");
            doc.text(`LOCAL/OCORRÊNCIA: ${mestre.DESCRICAO || mestre.descricao || "N/A"}`, 20, y + 16);
            
            // MEDIÇÕES EM VERMELHO
            doc.setTextColor(200, 0, 0); doc.setFont("helvetica", "bold");
            const bat = mestre.NIVEL_BATERIA || mestre.nivel_bateria || mestre.nivelBateria || "0.0";
            const vel = mestre.VELOCIDADE || mestre.velocidade || "0";
            const g = mestre.FORCAG || mestre.forcaG || "0.0";
            doc.text(`VELOCIDADE: ${vel} KM/H | FORÇA G: ${g} | BATERIA: ${bat}V`, 20, y + 25);
            
            doc.setTextColor(0); doc.setFont("helvetica", "normal");
            doc.text(`INCLINAÇÃO EIXOS: X:${mestre.INCX || mestre.incX || "0"}° / Y:${mestre.INCY || mestre.incY || "0"}°`, 20, y + 31);

            // HASH EM AZUL
            doc.setTextColor(0, 51, 153); doc.setFont("courier", "bold"); doc.setFontSize(7);
            const hRaw = (mestre.HASH_INTEGRIDADE || mestre.hashIntegridade || "DADO BRUTO").toUpperCase();
            const hBroken = doc.splitTextToSize(`HASH SHA-256: ${hRaw}`, 170);
            doc.text(hBroken, 20, y + 39);
            
            y += 60;
        });

        // --- SEÇÃO 2: LOGS DE AUDITORIA (DESTAQUE AUMENTADO) ---
        if (y > 200) { doc.addPage(); desenharBase(doc.internal.getNumberOfPages()); y = 45; }
        
        // Barra de título maior e fonte maior
        doc.setFillColor(15, 23, 42); doc.rect(15, y, 180, 12, 'F');
        doc.setTextColor(255); 
        doc.setFontSize(12); // AUMENTADO PARA 12
        doc.setFont("helvetica", "bold");
        doc.text("LOGS DE AUDITORIA E CADEIA DE CUSTÓDIA", 20, y + 8); 
        y += 18;

        logs.filter(l => (l.TIPO_EVENTO || l.tipoEvento) !== "TOMBAMENTO").forEach(log => {
            const desc = log.DESCRICAO || log.descricao || "SEM DESCRIÇÃO";
            const descLines = doc.splitTextToSize(`AÇÃO/JUSTIFICATIVA: ${desc}`, 170);
            const hAudit = (log.HASH_INTEGRIDADE || log.hashIntegridade || "N/A").toUpperCase();
            const hLines = doc.splitTextToSize(`HASH: ${hAudit}`, 170);

            const alturaNecessaria = (descLines.length * 4) + (hLines.length * 4) + 15;
            if (y + alturaNecessaria > 240) { doc.addPage(); desenharBase(doc.internal.getNumberOfPages()); y = 45; }

            doc.setFont("helvetica", "bold"); doc.setTextColor(0); doc.setFontSize(9);
            const dataRaw = log.DATA_OCORRENCIA || log.dataOcorrencia;
            doc.text(`${new Date(dataRaw).toLocaleString('pt-BR')} - ${log.TIPO_EVENTO || log.tipoEvento}`, 20, y);
            
            y += 5;
            doc.setFont("helvetica", "normal"); doc.setFontSize(8);
            doc.text(descLines, 20, y);
            
            y += (descLines.length * 4);
            doc.text(`OPERADOR: ${log.NOME_RESPONSAVEL || log.nomeResponsavel || "SISTEMA"} | IP: ${log.IP_ORIGEM || log.ipOrigem || '0.0.0.0'}`, 20, y);
            
            y += 4;
            doc.setTextColor(0, 51, 153); doc.setFont("courier", "bold"); doc.setFontSize(7);
            doc.text(hLines, 20, y);

            y += (hLines.length * 4) + 8;
        });

        // Assinaturas
        y = (y > 230) ? (doc.addPage(), desenharBase(doc.internal.getNumberOfPages()), 50) : 255;
        doc.setDrawColor(0); doc.line(20, y, 90, y); doc.line(120, y, 190, y);
        doc.setFontSize(8).setFont("helvetica", "bold").setTextColor(0);
        doc.text("PERITO / OPERADOR", 20, y + 5);
        doc.text("AUTORIDADE CERTIFICADORA", 120, y + 5);

        doc.save(`LAUDO_AUDITORIA_${prefixoVtr}.pdf`);
    } catch (e) { console.error("Erro ao gerar PDF:", e); }
};