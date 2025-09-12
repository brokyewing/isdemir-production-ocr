import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

const Login = () => {
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            const response = await authService.login(formData);

            if (response.success) {
                login(response.username, response.role);
                setMessage(`Hoş geldin ${response.username}!`);
            } else {
                setMessage(response.message || 'Giriş başarısız');
            }
        } catch (error) {
            setMessage('Giriş başarısız. Lütfen bilgilerinizi kontrol edin.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            fontFamily: 'Inter, sans-serif'
        }}>
            <div style={{
                backgroundColor: 'rgba(26, 26, 46, 0.85)',
                backdropFilter: 'blur(15px)',
                padding: '3rem',
                borderRadius: '16px',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.6)',
                width: '450px',
                border: '1px solid rgba(51, 65, 85, 0.6)'
            }}>
                {/* İSDEMİR Logo ve Header */}
                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <div style={{
                        fontSize: '4rem',
                        marginBottom: '1rem',
                        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                        borderRadius: '20px',
                        width: '80px',
                        height: '80px',
                        margin: '0 auto 1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 10px 15px -3px rgba(79, 70, 229, 0.4)'
                    }}>
                        🏭
                    </div>
                    <h1 style={{
                        color: '#f8fafc',
                        fontSize: '2rem',
                        fontWeight: '800',
                        marginBottom: '0.5rem',
                        letterSpacing: '0.05em',
                        textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
                    }}>
                        İSDEMİR
                    </h1>
                    <p style={{
                        color: '#cbd5e1',
                        fontSize: '1rem',
                        fontWeight: '500'
                    }}>
                        Stok Yönetim Sistemi
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '0.75rem',
                            fontWeight: '600',
                            color: '#f8fafc',
                            fontSize: '0.9rem'
                        }}>
                            Kullanıcı Adı
                        </label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="Kullanıcı adınızı girin"
                            style={{
                                width: '100%',
                                padding: '1rem',
                                border: '1px solid rgba(71, 85, 105, 0.6)',
                                borderRadius: '8px',
                                fontSize: '1rem',
                                boxSizing: 'border-box',
                                background: 'rgba(15, 15, 35, 0.8)',
                                backdropFilter: 'blur(10px)',
                                color: '#f8fafc',
                                transition: 'all 0.2s ease'
                            }}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#4f46e5';
                                e.target.style.boxShadow = '0 0 0 3px rgba(79, 70, 229, 0.1)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = 'rgba(71, 85, 105, 0.6)';
                                e.target.style.boxShadow = 'none';
                            }}
                            required
                        />
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '0.75rem',
                            fontWeight: '600',
                            color: '#f8fafc',
                            fontSize: '0.9rem'
                        }}>
                            Şifre
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Şifrenizi girin"
                            style={{
                                width: '100%',
                                padding: '1rem',
                                border: '1px solid rgba(71, 85, 105, 0.6)',
                                borderRadius: '8px',
                                fontSize: '1rem',
                                boxSizing: 'border-box',
                                background: 'rgba(15, 15, 35, 0.8)',
                                backdropFilter: 'blur(10px)',
                                color: '#f8fafc',
                                transition: 'all 0.2s ease'
                            }}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#4f46e5';
                                e.target.style.boxShadow = '0 0 0 3px rgba(79, 70, 229, 0.1)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = 'rgba(71, 85, 105, 0.6)';
                                e.target.style.boxShadow = 'none';
                            }}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '1rem',
                            background: loading ? 'rgba(107, 114, 128, 0.8)' : 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '1rem',
                            fontWeight: '600',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            transition: 'all 0.2s ease',
                            boxShadow: loading ? 'none' : '0 4px 14px 0 rgba(79, 70, 229, 0.3)'
                        }}
                        onMouseOver={(e) => !loading && (e.target.style.transform = 'translateY(-2px)')}
                        onMouseOut={(e) => !loading && (e.target.style.transform = 'translateY(0)')}
                    >
                        {loading ? (
                            <span>⏳ Giriş yapılıyor...</span>
                        ) : (
                            <span>🚪 Sisteme Giriş Yap</span>
                        )}
                    </button>
                </form>

                {message && (
                    <div style={{
                        marginTop: '1.5rem',
                        padding: '1rem',
                        backgroundColor: message.includes('Hoş geldin') ? 'rgba(5, 150, 105, 0.15)' : 'rgba(220, 38, 38, 0.15)',
                        backdropFilter: 'blur(10px)',
                        border: `1px solid ${message.includes('Hoş geldin') ? 'rgba(5, 150, 105, 0.3)' : 'rgba(220, 38, 38, 0.3)'}`,
                        borderRadius: '8px',
                        color: message.includes('Hoş geldin') ? '#10b981' : '#f87171',
                        textAlign: 'center',
                        fontWeight: '500'
                    }}>
                        {message}
                    </div>
                )}

                {/* Footer */}
                <div style={{
                    textAlign: 'center',
                    marginTop: '2rem',
                    color: '#64748b',
                    fontSize: '0.8rem'
                }}>
                    © 2025 İSDEMİR - Stok Yönetim Sistemi
                </div>
            </div>
        </div>
    );
};

export default Login;