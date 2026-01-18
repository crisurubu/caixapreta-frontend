import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, LayoutGrid, FileSearch, LogOut, Radio , Wrench} from 'lucide-react';

const Sidebar = ({ isExpanded }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const userRole = localStorage.getItem('user_role') || 'GUEST';

    // ... dentro do array navItems
    const navItems = [
        { path: '/', icon: <LayoutDashboard size={20} />, label: 'Monitoramento Geral', roles: ['ADMIN', 'AUDITOR', 'OPERADOR'] },
        { path: '/painel', icon: <LayoutGrid size={20} />, label: 'Painel de Cards', roles: ['ADMIN', 'OPERADOR'] }, // NOVA ROTA
        { path: '/auditoria', icon: <FileSearch size={20} />, label: 'Auditoria', roles: ['ADMIN', 'AUDITOR'] },
        // NOVO ITEM DE MENU: Apenas visível para ADMIN
        { 
            path: '/manutencao', 
            icon: <Wrench size={20} />, 
            label: 'Manutenção Técnica', 
            roles: ['ADMIN'] 
        },
    ];

    return (
        <aside className={`${isExpanded ? 'w-64' : 'w-14'} h-screen bg-[#1e1f22] border-r border-[#323232] flex flex-col fixed left-0 top-0 z-50 transition-all duration-300 ease-in-out overflow-hidden`}>
            <div className="h-10 flex items-center px-4 border-b border-[#323232] bg-[#2b2d30]">
                <Radio className="text-blue-500 shrink-0" size={20} />
                {isExpanded && (
                    <span className="ml-4 font-bold text-white whitespace-nowrap text-xs tracking-tighter">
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
                            className={`flex items-center h-9 px-4 transition-colors ${location.pathname === item.path ? 'bg-[#2e436e] text-blue-400' : 'text-slate-400 hover:bg-[#2b2d30] hover:text-slate-200'
                                }`}
                        >
                            <span className="shrink-0">{item.icon}</span>
                            {isExpanded && <span className="ml-4 text-xs font-medium whitespace-nowrap">{item.label}</span>}
                        </Link>
                    )
                ))}
            </nav>

            {/* Botão de Logout apenas ícone quando fechado */}
            <button onClick={() => { localStorage.clear(); navigate('/login'); }} className="h-12 flex items-center px-4 text-slate-500 hover:text-red-400 hover:bg-red-500/10 border-t border-[#323232]">
                <LogOut size={20} />
                {isExpanded && <span className="ml-4 text-xs font-bold">SAIR</span>}
            </button>
        </aside>
    );
};

export default Sidebar;

/**
 * --- O QUE ESTE CÓDIGO FAZ ---
 * 1. LARGURA CONDICIONAL: Usa a prop 'isExpanded' para alternar entre 64px e 256px.
 * 2. RENDERIZAÇÃO DE TEXTO: O operador '&&' garante que os nomes dos menus 
 * só apareçam quando houver espaço, mantendo a estética limpa.
 */