export const MOCK_AUDITORIA = [
  // --- JANEIRO 2026 (CASOS RECENTES) ---
  
  {
    uuid: "AC-1001",
    tipoEvento: "ALERTA_IMPACTO_CRITICO",
    dataOcorrencia: "2026-01-18T10:30:00", // Hoje
    prefixo: "VTR-01",
    nomeResponsavel: "SISTEMA",
    forcaG: 5.8,
    velocidade: 92.0,
    incX: 65,
    incY: 15,
    nivelBateria: 12.1,
    statusSirene: "ON",
    descricao: "Impacto frontal severo detectado. Possível perda total."
  },
  {
    uuid: "AC-1001",
    tipoEvento: "APROVACAO_ADMINISTRATIVA",
    dataOcorrencia: "2026-01-18T10:50:00", // Hoje
    prefixo: "VTR-01",
    nomeResponsavel: "TEN PM COSTA",
    forcaG: 0.0,
    velocidade: 0.0,
    incX: 65,
    incY: 15,
    nivelBateria: 11.4,
    statusSirene: "OFF",
    descricao: "Autorizado. Perícia técnica já acionada via sistema."
  },

  // --- DEZEMBRO 2025 (RETROATIVO) ---

  {
    uuid: "CP-2002",
    tipoEvento: "ALERTA_CAPOTAMENTO",
    dataOcorrencia: "2025-12-25T22:10:00", // Natal/2025
    prefixo: "VTR-08",
    nomeResponsavel: "SISTEMA",
    forcaG: 2.1,
    velocidade: 15.0,
    incX: 175,
    incY: 10,
    nivelBateria: 12.4,
    statusSirene: "ON",
    descricao: "Capotamento durante patrulhamento em via rural."
  },

  // --- NOVEMBRO 2025 (AUDITORIA DE CONDUTA ANTIGA) ---

  {
    uuid: "PV-3003",
    tipoEvento: "ALERTA_VELOCIDADE",
    dataOcorrencia: "2025-11-12T15:00:00", // Novembro/2025
    prefixo: "VTR-12",
    nomeResponsavel: "SISTEMA",
    forcaG: 1.2,
    velocidade: 178.5,
    incX: 2,
    incY: 0,
    nivelBateria: 14.1,
    statusSirene: "ON",
    descricao: "Velocidade excessiva detectada em área urbana."
  },

  // --- OUTUBRO 2025 (SOLICITAÇÃO PENDENTE) ---

  {
    uuid: "BT-4004",
    tipoEvento: "SOLICITACAO_DESTRAVA",
    dataOcorrencia: "2025-10-05T09:20:00", // Outubro/2025
    prefixo: "VTR-03",
    nomeResponsavel: "CB PM ROCHA",
    forcaG: 0.1,
    velocidade: 0.0,
    incX: 0,
    incY: 0,
    nivelBateria: 10.2,
    statusSirene: "OFF",
    descricao: "Solicitação manual de abertura de compartimento após pane elétrica."
  },

  // --- REGISTROS DE ROTINA ESPALHADOS ---

  { uuid: "ST-6006", tipoEvento: "STATUS_PERIODICO", dataOcorrencia: "2026-01-17T20:00:00", prefixo: "VTR-15", forcaG: 0.1, velocidade: 60.0, incX: 0, incY: 0, nivelBateria: 13.8, statusSirene: "OFF", descricao: "Patrulhamento preventivo ontem." },
  { uuid: "ST-7007", tipoEvento: "STATUS_PERIODICO", dataOcorrencia: "2025-12-01T14:30:00", prefixo: "VTR-09", forcaG: 0.0, velocidade: 0.0, incX: 1, incY: 0, nivelBateria: 12.9, statusSirene: "OFF", descricao: "Status nominal em início de Dezembro." },
  { uuid: "ST-8008", tipoEvento: "STATUS_PERIODICO", dataOcorrencia: "2025-06-15T12:00:00", prefixo: "VTR-04", forcaG: 0.2, velocidade: 45.0, incX: -2, incY: 1, nivelBateria: 13.6, statusSirene: "OFF", descricao: "Log histórico de Junho/2025." }
];