import { Navigate, useLocation } from 'react-router-dom';

const Guard = ({ children, roles }) => {
  const location = useLocation();
  
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('user_role');

  // VERIFICAÇÃO 1: Autenticação Básica
  if (!token) {
    // Limpa resíduos caso o token não exista mas existam outros dados
    localStorage.clear(); 
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // VERIFICAÇÃO 2: Autorização por Nível (RBAC)
  // Se a rota exige roles e a do usuário não está na lista
  if (roles && !roles.includes(userRole)) {
    console.warn(`Acesso negado: Usuário ${userRole} não tem permissão para esta rota.`);
    return <Navigate to="/" replace />;
  }

  return children;
};

export default Guard;

/* * --- DOCUMENTAÇÃO DO COMPONENTE GUARD ---
 * 1. O QUE ELE FAZ:
 * Atua como um "filtro de interceptação" no Frontend. Ele impede que usuários
 * não autenticados ou sem permissão visualizem componentes sensíveis.
 * * 2. EXPLICAÇÃO DOS PARÂMETROS:
 * - children: É a página que queremos proteger (ex: DashHome).
 * - roles: Uma lista de quem pode entrar (ex: ['ADMIN', 'AUDITOR']).
 */