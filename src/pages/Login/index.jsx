import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, User, Radio, AlertTriangle } from 'lucide-react';
import api from '../../services/api'; // Importando sua instância Axios

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [erro, setErro] = useState(null); // Estado para mensagens de erro da API
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErro(null);
    setLoading(true);

    try {
      // 1. Chamada real para o AuthController do Java
      const response = await api.post('/auth/login', { 
        username: username, 
        password: password 
      });

      // 2. Persistência dos dados de sessão
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user_role', 'ADMIN'); // Ou o que vier do backend
      localStorage.setItem('user_name', response.data.user);

      // 3. Redirecionamento para a Home
      navigate('/'); 
      
    } catch (err) {
      console.error("ERRO_AUTENTICACAO:", err);
      setErro("ACESSO_NEGADO: Credenciais inválidas ou servidor offline.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl shadow-blue-900/10">
        
        <div className="flex flex-col items-center gap-3 mb-10">
          <div className="p-4 bg-blue-500/10 rounded-2xl text-blue-500 shadow-inner">
            <Radio size={48} className={loading ? "animate-spin" : "animate-pulse"} />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-black text-white uppercase tracking-tighter">
              Caixa <span className="text-blue-500">Preta</span>
            </h1>
            <p className="text-slate-500 text-[10px] font-mono uppercase tracking-[0.2em]">
              Sistema de Monitoramento Tático
            </p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          {/* Mensagem de Erro Dinâmica */}
          {erro && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-xl text-[10px] font-mono flex items-center gap-2">
              <AlertTriangle size={14} /> {erro}
            </div>
          )}

          <div className="relative">
            <User className="absolute left-4 top-4 text-slate-500" size={20} />
            <input 
              type="text" 
              placeholder="USUÁRIO" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 pl-12 text-white font-mono focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
              disabled={loading}
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-4 text-slate-500" size={20} />
            <input 
              type="password" 
              placeholder="SENHA" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 pl-12 text-white font-mono focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
              disabled={loading}
              required
            />
          </div>

          <button 
            type="submit"
            disabled={loading}
            className={`group relative flex items-center justify-center gap-3 ${loading ? 'bg-slate-700' : 'bg-blue-600 hover:bg-blue-500'} text-white font-black py-4 rounded-2xl shadow-lg transition-all uppercase tracking-widest text-sm`}
          >
            <span>{loading ? 'AUTENTICANDO...' : 'Acessar Painel'}</span>
            <ShieldCheck size={20} className={loading ? "animate-bounce" : "group-hover:scale-110 transition-transform"} />
          </button>
        </form>

        <footer className="mt-8 text-center">
          <p className="text-slate-600 text-[10px] font-mono uppercase">
            Acesso restrito a pessoal autorizado
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Login;

/* --- DOCUMENTAÇÃO TÉCNICA LOGIN_INTEGRADO ---
 * 1. O QUE FAZ: Realiza o handshake de segurança entre o operador e a API Spring Boot.
 * 2. GESTÃO DE ESTADO: Adiciona estados de 'loading' e 'erro' para feedback em tempo real durante a requisição.
 * 3. SEGURANÇA: Persiste o JWT (Json Web Token) no localStorage para autorizar chamadas em outras telas.
 * 4. UX: Desabilita campos durante o processamento para evitar múltiplas submissões de formulário.
 */