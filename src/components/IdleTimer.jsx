import { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const IdleTimer = ({ timeoutInMinutes = 30 }) => {
  const navigate = useNavigate();
  const timeoutMs = timeoutInMinutes * 60 * 1000;
  let timer;

  const handleLogout = useCallback(() => {
    console.warn("Sessão encerrada por inatividade.");
    localStorage.clear(); // Limpa Token, Role, etc.
    navigate('/login');
  }, [navigate]);

  const resetTimer = useCallback(() => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(handleLogout, timeoutMs);
  }, [handleLogout, timeoutMs]);

  useEffect(() => {
    // Eventos que indicam que o usuário está ativo
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];

    // Inicia o timer
    resetTimer();

    // Adiciona os ouvintes de eventos
    events.forEach(event => document.addEventListener(event, resetTimer));

    // Limpeza ao desmontar o componente
    return () => {
      if (timer) clearTimeout(timer);
      events.forEach(event => document.removeEventListener(event, resetTimer));
    };
  }, [resetTimer]);

  return null; // Este componente não renderiza nada visual
};

export default IdleTimer;