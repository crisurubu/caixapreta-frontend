import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from "../services/api"; // Certifique-se que o caminho da API está correto
import { 
    LayoutDashboard, 
    LayoutGrid, 
    FileSearch, 
    LogOut, 
    Radio, 
    Wrench, 
    Cpu,
    ShieldCheck
} from 'lucide-react';

const Sidebar = ({ isExpanded }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const userRole = localStorage.getItem('user_role') || 'GUEST';
    
    // --- ESTADO PARA O CONTADOR ---
    const [countPendentes, setCountPendentes] = useState(0);

    // --- BUSCA AUTOMÁTICA DE NOTIFICAÇÕES ---
    useEffect(() => {
        if (userRole !== 'ADMIN') return;

        const checkPendentes = async () => {
            try {
                const res = await api.get('/viaturas/pendentes');
                setCountPendentes(res.data.length);
            } catch (err) {
                console.error("Erro no badge da sidebar:", err);
            }
        };

        checkPendentes();
        const interval = setInterval(checkPendentes, 10000); // Checa a cada 10s para não sobrecarregar
        return () => clearInterval(interval);
    }, [userRole]);

    const navItems = [
        { path: '/', icon: <LayoutDashboard size={20} />, label: 'Monitoramento Geral', roles: ['ADMIN', 'AUDITOR', 'OPERADOR'] },
        { path: '/painel', icon: <LayoutGrid size={20} />, label: 'Painel de Cards', roles: ['ADMIN', 'OPERADOR'] },
        { path: '/auditoria', icon: <FileSearch size={20} />, label: 'Auditoria', roles: ['ADMIN', 'AUDITOR'] },

        // --- NOVO ITEM: VALIDADOR DE LAUDOS (CUSTÓDIA DIGITAL) ---
        { 
            path: '/validar-laudo', 
            icon: <ShieldCheck size={20} className="text-green-500" />, // Destaque em verde para segurança
            label: 'Validar Autenticidade', 
            roles: ['ADMIN', 'AUDITOR'] 
        },
        { 
            
            path: '/admin/frota', 
            icon: (
                <div className="relative">
                    <Cpu size={20} />
                    {/* --- O BALÃOZINHO VERMELHO --- */}
                    {countPendentes > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center border-2 border-[#1e1f22] animate-bounce">
                            {countPendentes > 99 ? '99+' : countPendentes}
                        </span>
                    )}
                </div>
            ), 
            label: 'Gestão de Frota', 
            roles: ['ADMIN'] 
        },
        { path: '/manutencao', icon: <Wrench size={20} />, label: 'Manutenção Técnica', roles: ['ADMIN'] },
    ];

    return (
        <aside className={`${isExpanded ? 'w-64' : 'w-14'} h-screen bg-[#1e1f22] border-r border-[#323232] flex flex-col fixed left-0 top-0 z-50 transition-all duration-300 ease-in-out overflow-hidden`}>
            {/* ... restante do seu código da Sidebar (Header, Nav e Botão Sair) ... */}
            <div className="h-10 flex items-center px-4 border-b border-[#323232] bg-[#2b2d30]">
                <Radio className="text-blue-500 shrink-0" size={20} />
                {isExpanded && (
                    <span className="ml-4 font-bold text-white whitespace-nowrap text-xs tracking-tighter uppercase">
                        CAIXA PRETA <span className="text-blue-500">V2</span>
                    </span>
                )}
            </div>

            <nav className="flex-1 py-4 flex flex-col gap-1">
                {navItems.map((item) => (
                    (item.roles?.includes(userRole)) && (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center h-9 px-4 transition-colors ${
                                location.pathname === item.path 
                                ? 'bg-[#2e436e] text-blue-400 border-r-2 border-blue-500' 
                                : 'text-slate-400 hover:bg-[#2b2d30] hover:text-slate-200'
                            }`}
                        >
                            <span className="shrink-0">{item.icon}</span>
                            {isExpanded && <span className="ml-4 text-[11px] font-bold uppercase whitespace-nowrap tracking-tight">{item.label}</span>}
                        </Link>
                    )
                ))}
            </nav>

            <button 
                onClick={() => { localStorage.clear(); navigate('/login'); }} 
                className="h-12 flex items-center px-4 text-slate-500 hover:text-red-400 hover:bg-red-500/10 border-t border-[#323232] transition-all"
            >
                <LogOut size={20} />
                {isExpanded && <span className="ml-4 text-[11px] font-bold uppercase tracking-widest">SAIR</span>}
            </button>
        </aside>
    );
};

export default Sidebar;

// --- RESUMO DAS ALTERAÇÕES ---
/**
 * 1. ÍCONE DE SEGURANÇA: Adicionado o 'ShieldCheck' da Lucide para representar visualmente a validação de segurança.
 * 2. ACESSO NA SIDEBAR: Nova opção "Validar Autenticidade" inserida no menu de navegação.
 * 3. CONTROLE DE ACESSO: Restrito para perfis 'ADMIN' e 'AUDITOR', seguindo a regra de negócio da página.
 * 4. DESTAQUE VISUAL: O ícone foi configurado com a cor verde para destacar que se trata de uma ferramenta de confirmação positiva de dados.
 */