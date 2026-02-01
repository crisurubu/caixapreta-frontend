import { useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const IdleTimer = ({ timeoutInMinutes = 720 }) => {
  const navigate = useNavigate();
  
  // GARANTIA: Se alguém passar um valor baixo (tipo 15) por erro nas rotas, 
  // o componente força 720 minutos (12 horas) para o monitoramento.
  const tempoFinal = timeoutInMinutes < 60 ? 720 : timeoutInMinutes;
  const timeoutMs = tempoFinal * 60 * 1000;
  
  const timerRef = useRef(null);

  const handleLogout = useCallback(() => {
    // Adicionamos o horário no log para você saber exatamente quando ocorreu
    console.warn(`Logout automático em: ${new Date().toLocaleTimeString()} - Motivo: Inatividade real de 12h.`);
    localStorage.clear(); 
    navigate('/login');
  }, [navigate]);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(handleLogout, timeoutMs);
  }, [handleLogout, timeoutMs]);

  useEffect(() => {
    // 1. LIMPEZA BRUTA: Mata qualquer processo de timeout que sobrou na memória
    for (let i = 0; i < 100; i++) {
        window.clearTimeout(i);
    }

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click', 'wheel'];

    resetTimer();

    events.forEach(event => document.addEventListener(event, resetTimer));

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach(event => document.removeEventListener(event, resetTimer));
    };
  }, [resetTimer]);

  return null;
};
export default IdleTimer;