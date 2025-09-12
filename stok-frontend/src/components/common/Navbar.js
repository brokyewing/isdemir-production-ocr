import React from 'react';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
    const { user, userRole, logout, isAdmin } = useAuth();

    return (
        <nav style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
            padding: '1rem 2rem',
            color: '#f8fafc',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
            borderBottom: '1px solid #334155',
            position: 'sticky',
            top: 0,
            zIndex: 1000
        }}>
            {/* Sol Taraf - Logo ve Panel Göstergesi */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem'
                }}>
                    <div style={{
                        width: '48px',
                        height: '48px',
                        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.5rem'
                    }}>
                        🏭
                    </div>
                    <div>
                        <h2 style={{
                            margin: 0,
                            fontSize: '1.5rem',
                            fontWeight: '800',
                            letterSpacing: '0.05em'
                        }}>
                            İSDEMİR
                        </h2>
                        {/* Bu kısım kaldırıldı: "Stok Yönetim Sistemi" */}
                    </div>
                </div>

                {/* Panel Göstergesi - Bu kalsın */}
                <div style={{
                    backgroundColor: isAdmin ? 'rgba(79, 70, 229, 0.2)' : 'rgba(124, 58, 237, 0.2)',
                    color: isAdmin ? '#4f46e5' : '#7c3aed',
                    padding: '0.5rem 1rem',
                    borderRadius: '20px',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                    border: `1px solid ${isAdmin ? 'rgba(79, 70, 229, 0.3)' : 'rgba(124, 58, 237, 0.3)'}`
                }}>
                    {isAdmin ? '🔧 Admin Panel' : '👤 Kullanıcı Panel'}
                </div>
            </div>

            {/* Sağ Taraf - Kullanıcı Bilgileri */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1.5rem'
            }}>
                {/* Kullanıcı Bilgileri */}
                <div style={{
                    textAlign: 'right',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.25rem'
                }}>
                    <div style={{
                        fontWeight: '700',
                        fontSize: '1rem',
                        color: '#f8fafc'
                    }}>
                        {user}
                    </div>
                    <div style={{
                        fontSize: '0.75rem',
                        color: '#cbd5e1',
                        fontWeight: '500'
                    }}>
                        {userRole} • Aktif
                    </div>
                </div>

                {/* Çıkış Butonu */}
                <button
                    onClick={logout}
                    style={{
                        background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                        color: 'white',
                        border: 'none',
                        padding: '0.75rem 1.5rem',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}
                    onMouseOver={(e) => {
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 10px 15px -3px rgba(220, 38, 38, 0.4)';
                    }}
                    onMouseOut={(e) => {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = 'none';
                    }}
                >
                    🚪 Çıkış Yap
                </button>
            </div>
        </nav>
    );
};

export default Navbar;