import { Routes, Route, Navigate } from 'react-router-dom';
import Guard from './Guard'; 
import MainLayout from '../components/MainLayout'; 
import IdleTimer from '../components/IdleTimer'; // 1. IMPORTAÇÃO DO TIMER

import Login from '../pages/Login';
import DashHome from '../pages/DashHome';
import Auditoria from '../pages/Auditoria';
import MonitoramentoPainel from '../pages/MonitoramentoPainel';
import DetalheViatura from '../pages/DetalheViatura'; 
import Manutencao from '../pages/Manutencao';
import GestaoFrota from '../pages/admin/GestaoFrota';
import ValidadorHash from '../pages/PaginaAuditoriaHash'

export const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />

            {/* ROTA HOME */}
            <Route path="/" element={
                <Guard roles={['ADMIN', 'AUDITOR', 'OPERADOR']}>
                    <IdleTimer /> {/* 2. MONITOR DE INATIVIDADE AQUI */}
                    <MainLayout>
                        <DashHome />
                    </MainLayout>
                </Guard>
            } />
            {/* ✅ NOVA ROTA: GESTÃO DE FROTA (BATISMO DE HARDWARE) */}
            <Route path="/admin/frota" element={
                <Guard roles={['ADMIN']}>
                    <IdleTimer />
                    <MainLayout>
                        <GestaoFrota />
                    </MainLayout>
                </Guard>
            } />
            {/* ✅ NOVA ROTA: VALIDADOR DE CUSTÓDIA (CHECK-HASH) */}
            <Route path="/validar-laudo" element={
                <Guard roles={['ADMIN', 'AUDITOR']}>
                    <IdleTimer />
                    <MainLayout>
                        <ValidadorHash />
                    </MainLayout>
                </Guard>
            } />

            {/* ROTA TÉCNICA */}
            <Route path="/manutencao" element={
                <Guard roles={['ADMIN']}>
                    <IdleTimer />
                    <MainLayout>
                        <Manutencao />
                    </MainLayout>
                </Guard>
            } />

            {/* ROTA AUDITORIA */}
            <Route path="/auditoria" element={
                <Guard roles={['ADMIN', 'AUDITOR']}>
                    <IdleTimer  />
                    <MainLayout>
                        <Auditoria />
                    </MainLayout>
                </Guard>
            } />

            {/* ROTA PAINEL */}
            <Route path="/painel" element={
                <Guard roles={['ADMIN', 'OPERADOR']}>
                    <IdleTimer />
                    <MainLayout>
                        <MonitoramentoPainel />
                    </MainLayout>
                </Guard>
            } />

            {/* ROTA DETALHE VIATURA */}
            <Route path="/vtr/:id" element={
                <Guard roles={['ADMIN', 'OPERADOR']}>
                    <IdleTimer  />
                    <MainLayout>
                        <DetalheViatura />
                    </MainLayout>
                </Guard>
            } />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};
/**
 * --- O QUE ESTE CÓDIGO FAZ (RESUMO) ---
 * 1. RESOLUÇÃO DE DEPENDÊNCIAS: Corrige os caminhos relativos de importação para que o Vite localize o componente 'Guard' e o 'MainLayout' corretamente.
 * 2. MAPEAMENTO DINÂMICO: Reestabelece a rota '/vtr/:id', conectando o clique do painel à página de DetalheViatura.
 * 3. SEGURANÇA DE ACESSO: Mantém a proteção por níveis de usuário (roles) para garantir que apenas pessoas autorizadas vejam os dados da Caixa-Preta.
 */