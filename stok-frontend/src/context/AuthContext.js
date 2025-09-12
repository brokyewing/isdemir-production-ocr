import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        const savedRole = localStorage.getItem('userRole');

        if (savedUser && savedRole) {
            setUser(savedUser);
            setUserRole(savedRole);
        }
        setLoading(false);
    }, []);

    const login = (username, role) => {
        setUser(username);
        setUserRole(role);
        localStorage.setItem('user', username);
        localStorage.setItem('userRole', role);
    };

    const logout = () => {
        setUser(null);
        setUserRole(null);
        localStorage.removeItem('user');
        localStorage.removeItem('userRole');
    };

    const value = {
        user,
        userRole,
        login,
        logout,
        isAuthenticated: !!user,
        isAdmin: userRole === 'ADMIN',
        isUser: userRole === 'USER',
        loading
    };

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                background: '#0f0f23',
                color: '#f8fafc'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏭</div>
                    <h2>İSDEMİR</h2>
                    <p>Sistem yükleniyor...</p>
                </div>
            </div>
        );
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};