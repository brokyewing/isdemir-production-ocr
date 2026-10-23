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
            <div className="flex items-center justify-center min-h-screen bg-background text-foreground">
                <div className="text-center space-y-3">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 text-white mx-auto">
                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/></svg>
                    </div>
                    <h2 className="text-xl font-bold">İSDEMİR</h2>
                    <p className="text-muted-foreground text-sm">Sistem yükleniyor...</p>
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