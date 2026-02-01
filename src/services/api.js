import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8080/api'
});

/**
 * INTERCEPTOR DE REQUISIÇÃO
 * Blindagem: Garante que o token seja enviado sempre que existir.
 */
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token'); 
    
    if (token) {
        // Garante o formato Bearer sem duplicar
        const tokenLimpo = token.replace('Bearer ', '');
        config.headers.Authorization = `Bearer ${tokenLimpo}`;
    }
    
    return config;
}, (error) => {
    return Promise.reject(error);
});

/**
 * INTERCEPTOR DE RESPOSTA (O Coração da Estabilidade)
 * Blindagem: Diferencia erro de autenticação de erro de autorização.
 */
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // 401: TOKEN INVÁLIDO OU EXPIRADO (AQUI SIM, FAZ LOGOFF)
        if (error.response && error.response.status === 401) {
            console.error("Sessão expirada. Redirecionando...");
            localStorage.clear(); // Limpa tudo para evitar lixo de sessão
            
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        
        // 403: VOCÊ ESTÁ LOGADO, MAS NÃO TEM PERMISSÃO (NÃO FAZ LOGOFF)
        // Isso evita o loop infinito se um endpoint falhar por regra de ADMIN
        if (error.response && error.response.status === 403) {
            console.warn("Acesso restrito: Você não tem permissão para esta ação.");
            // Apenas rejeita a promessa para o componente tratar o erro
        }

        return Promise.reject(error);
    }
);

// Funções de exportação
export const buscarSessaoIncidente = async (uuid) => {
    const response = await api.get(`/auditoria/incidente/${uuid}`);
    return response.data;
};

export const registrarDownloadLaudo = async (dados) => {
    const response = await api.post('/auditoria/registrar-download', dados);
    return response.data;
};

export default api;