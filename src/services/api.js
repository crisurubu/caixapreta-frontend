import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api'
});

// INTERCEPTOR DE REQUISIÇÃO: Envia o token automaticamente
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// INTERCEPTOR DE RESPOSTA: O "Segurança" do Logoff
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Se o backend retornar 401 (Não autorizado) ou 403 (Proibido/Expirado)
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      console.error("Sessão inválida ou expirada. Realizando logoff...");
      
      // Limpa tudo para garantir
      localStorage.removeItem('token');
      localStorage.removeItem('user_role');
      localStorage.removeItem('user_name');
      
      // Redireciona forçadamente para o login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;