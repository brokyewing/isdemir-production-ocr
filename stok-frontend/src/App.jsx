import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './components/theme-provider'
import { AppLayout } from './components/layout/AppLayout'
import Login from './components/auth/Login.jsx'
import AdminRoutes from './components/admin/AdminRoutes'
import UserDashboard from './components/user/UserDashboard.jsx'
import { APP_BASE_PATH } from './services/api'

const AppContent = () => {
  const { isAuthenticated, isAdmin, loading } = useAuth()

  if (loading) return null

  return (
    <Router basename={APP_BASE_PATH || undefined}>
      <Routes>
        {/* Login */}
        <Route
          path="/login"
          element={!isAuthenticated ? <Login /> : <Navigate to={isAdmin ? '/admin' : '/user'} replace />}
        />

        {/* Admin */}
        <Route
          path="/admin/*"
          element={
            isAuthenticated && isAdmin ? (
              <AppLayout role="admin">
                <AdminRoutes />
              </AppLayout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* User */}
        <Route
          path="/user/*"
          element={
            isAuthenticated && !isAdmin ? (
              <AppLayout role="user">
                <UserDashboard />
              </AppLayout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Root */}
        <Route
          path="/"
          element={
            isAuthenticated
              ? <Navigate to={isAdmin ? '/admin' : '/user'} replace />
              : <Navigate to="/login" replace />
          }
        />

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="isdemir-theme">
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
