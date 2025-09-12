import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/auth/Login';
import AdminDashboard from './components/admin/AdminDashboard';
import UserDashboard from './components/user/UserDashboard';
import Navbar from './components/common/Navbar';
import factoryImage from './assets/isdemir-factory.jpg';

const AppContent = () => {
    const { isAuthenticated, isAdmin, loading } = useAuth();

    if (loading) {
        return null;
    }

    return (
        <Router>
            <div className="App">
                {/* Navbar */}
                {isAuthenticated && <Navbar />}

                <Routes>
                    {/* Login Route */}
                    <Route
                        path="/login"
                        element={
                            !isAuthenticated ?
                                <Login /> :
                                <Navigate to={isAdmin ? '/admin' : '/user'} replace />
                        }
                    />

                    {/* Admin Routes */}
                    <Route
                        path="/admin/*"
                        element={
                            isAuthenticated && isAdmin ?
                                <AdminDashboard /> :
                                <Navigate to="/login" replace />
                        }
                    />

                    {/* User Routes */}
                    <Route
                        path="/user/*"
                        element={
                            isAuthenticated && !isAdmin ?
                                <UserDashboard /> :
                                <Navigate to="/login" replace />
                        }
                    />

                    {/* Root Route */}
                    <Route
                        path="/"
                        element={
                            isAuthenticated ?
                                <Navigate to={isAdmin ? '/admin' : '/user'} replace /> :
                                <Navigate to="/login" replace />
                        }
                    />

                    {/* 404 */}
                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />
                </Routes>
            </div>
        </Router>
    );
};

const appStyle = {
    backgroundImage: `linear-gradient(rgba(15, 15, 35, 0.85), rgba(15, 15, 35, 0.85)), url(${factoryImage})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
    minHeight: '100vh'
};

function App() {
    return (
        <div style={appStyle}>
            <AuthProvider>
                <AppContent />
            </AuthProvider>
        </div>
    );
}

export default App;