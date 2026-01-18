import React from 'react';

const GestaoDestrava = ({ solicitacoes, onAprovar }) => {
    return (
        <div className="gestao-destrava-list">
            {solicitacoes.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#64748b', border: '1px dashed #334155', borderRadius: '8px' }}>
                    Nenhuma solicitação de liberação pendente.
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '15px' }}>
                    {solicitacoes.map(sol => (
                        <div key={sol.id} style={{ 
                            backgroundColor: '#1e293b', 
                            padding: '20px', 
                            borderRadius: '10px', 
                            display: 'flex', 
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            borderLeft: '5px solid #eab308'
                        }}>
                            <div>
                                <span style={{ color: '#eab308', fontWeight: 'bold', fontSize: '1.2em' }}>{sol.vtrPrefixo}</span>
                                <p style={{ margin: '5px 0', fontSize: '14px', color: '#f8fafc' }}>
                                    <strong>Solicitante:</strong> {sol.usuarioNome}
                                </p>
                                <p style={{ margin: '5px 0', fontSize: '13px', color: '#94a3b8', fontStyle: 'italic' }}>
                                    "{sol.justificativaOperador}"
                                </p>
                            </div>

                            <button 
                                onClick={() => onAprovar(sol)}
                                style={{ backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '12px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                                AUTORIZAR MANUTENÇÃO
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default GestaoDestrava;