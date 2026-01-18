export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}

/**
 * --- O QUE ESTE CÓDIGO FAZ ---
 * 1. CONFIGURAÇÃO DE PROCESSAMENTO: Indica ao PostCSS que ele deve usar o novo motor do 
 * Tailwind (v4) para transformar as diretivas de CSS em estilos reais.
 * 2. COMPATIBILIDADE: Resolve o erro de pacote movido, garantindo que o Vite consiga 
 * compilar seus arquivos .css sem travar.
 */