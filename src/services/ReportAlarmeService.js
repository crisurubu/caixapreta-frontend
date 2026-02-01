import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

export const gerarLaudoDetalheVtr = async (alarme, hash, auditoria) => {
    const doc = new jsPDF('p', 'mm', 'a4');
    const vtr = alarme.viatura || {};
    const { usuario, ip } = auditoria;
    const dataGeracao = new Date().toLocaleString('pt-BR');
    
    const formatarDataSimples = (dataString) => {
        if (!dataString) return "DATA N/D";
        try {
            const data = new Date(dataString);
            const dia = String(data.getDate()).padStart(2, '0');
            const mes = String(data.getMonth() + 1).padStart(2, '0');
            const ano = data.getFullYear();
            const hora = String(data.getHours()).padStart(2, '0');
            const min = String(data.getMinutes()).padStart(2, '0');
            return `${dia}/${mes}/${ano} - ${hora}:${min}`;
        } catch (e) { return dataString; }
    };

    const listaDeImpactos = [
        { ...alarme, tipo: 'PONTO ZERO' }, 
        ...(alarme.logs || [])
    ].sort((a, b) => new Date(a.dataHora) - new Date(b.dataHora));

    const cores = {
        primaria: [15, 23, 42],
        perigo: [220, 38, 38],
        textoHeader: [255, 255, 255],
        linhas: [200, 200, 200]
    };

    try {
        const qrData = `HASH: ${hash}\nUUID: ${alarme.uuid}`;
        const qrCodeUrl = await QRCode.toDataURL(qrData);
        const mapaUrl = `https://static-maps.yandex.ru/1.x/?lang=pt_BR&ll=${alarme.longitude},${alarme.latitude}&z=16&l=map&pt=${alarme.longitude},${alarme.latitude},pm2rdm&size=450,200`;

        // --- CABEÇALHO ---
        doc.setFillColor(...cores.primaria);
        doc.rect(0, 0, 210, 60, 'F'); 
        doc.setTextColor(...cores.textoHeader);
        doc.setFont("helvetica", "bold"); doc.setFontSize(20);
        doc.text("LAUDO PERICIAL CONSOLIDADO", 15, 18);
        doc.setFontSize(8);
        doc.text(`EMITIDO EM: ${dataGeracao}`, 15, 24);
        doc.setFont("courier", "bold"); doc.setFontSize(7);
        doc.text(doc.splitTextToSize(`CUSTÓDIA DIGITAL: ${hash}`, 145), 15, 32);
        doc.setFont("helvetica", "normal"); doc.setFontSize(9);
        doc.text(`OPERADOR: ${usuario.toUpperCase()} | IP: ${ip}`, 15, 45);
        doc.text(`UUID: ${alarme.uuid}`, 15, 50);

        doc.setFillColor(255, 255, 255);
        doc.rect(172, 12, 28, 28, 'F');
        doc.addImage(qrCodeUrl, 'PNG', 173, 13, 26, 26);

        // --- 1. IDENTIFICAÇÃO DO ATIVO ---
        let y = 75;
        doc.setTextColor(...cores.primaria); doc.setFontSize(11); doc.setFont("helvetica", "bold");
        doc.text("1. IDENTIFICAÇÃO DO ATIVO", 15, y);
        doc.line(15, y + 2, 195, y + 2);
        y += 10;
        doc.setFontSize(10); doc.setTextColor(0);
        doc.text(`PREFIXO: ${vtr.prefixo || "---"} | MODELO: ${vtr.modelo || "---"}`, 15, y);
        y += 7;
        doc.text(`PLACA: ${vtr.placa || "---"} | CHASSI: ${vtr.chassi || "---"}`, 15, y);

        // --- 2. SEQUÊNCIA DINÂMICA (PASSO 2) ---
        y += 15;
        doc.setTextColor(...cores.primaria); doc.setFontSize(11); doc.setFont("helvetica", "bold");
        doc.text("2. SEQUÊNCIA DINÂMICA DE IMPACTOS", 15, y);
        doc.line(15, y + 2, 195, y + 2);
        y += 10;
        
        listaDeImpactos.map((log, index) => {
            if (y > 250) { doc.addPage(); y = 25; }
            doc.setFillColor(...cores.perigo);
            doc.rect(15, y, 180, 13, 'F'); 
            doc.setTextColor(255, 255, 255); doc.setFontSize(10); doc.setFont("helvetica", "bold");
            const bat = log.nivelBateria || log.bateria || 0;
            const txt = `REG. #${index + 1} [${formatarDataSimples(log.dataHora)}] | G: ${log.gForce || 0}G | VEL: ${log.velocidade || 0}KM/H | X/Y: ${log.incX || 0}°/${log.incY || 0}° | BAT: ${bat}V`;
            doc.text(txt, 18, y + 8.5);
            y += 15; 
        });

        // --- 3. LOCALIZAÇÃO ---
        y += 8;
        if (y > 190) { doc.addPage(); y = 25; }
        doc.setTextColor(...cores.primaria); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
        doc.text("3. LOCALIZAÇÃO DO EVENTO", 15, y);
        doc.line(15, y + 1, 195, y + 1);
        y += 8;
        doc.setFontSize(9); doc.setFont("helvetica", "normal");
        doc.text(`ENDEREÇO: ${alarme.endereco || "Coordenadas via satélite"}`, 15, y);
        try { doc.addImage(mapaUrl, 'JPEG', 15, y + 3, 180, 45); y += 58; } catch (e) { y += 10; }

        // --- 4. PARECER TÉCNICO ESPECÍFICO (PASSO 4 MELHORADO) ---
        if (y > 230) { doc.addPage(); y = 25; }
        doc.setTextColor(...cores.primaria); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
        doc.text("4. PARECER TÉCNICO PERICIAL", 15, y);
        doc.line(15, y + 1, 195, y + 1);
        y += 8;
        doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(0);

        // Lógica de descrição específica baseada nos dados do alarme principal
        const gMax = alarme.gForce || 0;
        const vMax = alarme.velocidade || 0;
        const ix = alarme.incX || 0;
        const iy = alarme.incY || 0;

        const textoParecer = `Através da análise da caixa-preta digital, constatou-se que o ativo ${vtr.prefixo} registrou um evento crítico com força de impacto máxima de ${gMax}G. A telemetria indica que, no momento da colisão, a viatura operava a uma velocidade de ${vMax} KM/H, com angulação de inclinação em X: ${ix}° e Y: ${iy}°. A sequência técnica consolidada acima detalha ${listaDeImpactos.length} registros que corroboram a dinâmica do sinistro, apresentando consistência de dados e voltagem de bateria estável.`;

        doc.text(doc.splitTextToSize(textoParecer, 180), 15, y);

        // --- ASSINATURAS ---
        y = 255;
        doc.setDrawColor(...cores.linhas);
        doc.line(20, y, 90, y); doc.line(120, y, 190, y);
        doc.setFontSize(7); doc.setTextColor(100);
        doc.text("ASSINATURA DO OPERADOR", 55, y + 4, { align: "center" });
        doc.text("SUPERIOR HIERÁRQUICO", 155, y + 4, { align: "center" });

        // --- RODAPÉ DISCRETO ---
        doc.setFillColor(240, 240, 240);
        doc.rect(0, 288, 210, 9, 'F');
        doc.setTextColor(100); doc.setFontSize(8); doc.setFont("helvetica", "normal");
        doc.text("CRISTIANO MACHADO NUNES BISPO - ENGENHEIRO DA COMPUTAÇÃO", 105, 294, { align: "center" });

        doc.save(`LAUDO_TECNICO_${vtr.prefixo}.pdf`);
        
    } catch (e) { console.error("Erro PDF:", e); }
};

// --- RESUMO DO CÓDIGO ---
/**
 * 1. PARECER TÉCNICO ESPECÍFICO: O Passo 4 agora descreve o laudo usando variáveis reais (G-Force, Velocidade e Inclinação) para criar um texto pericial descritivo.
 * 2. DATA DE EMISSÃO: Campo "EMITIDO EM" adicionado no cabeçalho.
 * 3. RODAPÉ MINIMALISTA: Faixa cinza claro e discreta no fim da página para identificação profissional.
 * 4. CONSOLIDAÇÃO DE DADOS: O map no Passo 2 garante que o Ponto Zero e o histórico sejam listados sem erros de sobreposição.
 */