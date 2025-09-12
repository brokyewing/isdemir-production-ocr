import api from './api';

export const authService = {
    // Kullanıcı giriş
    login: async (loginData) => {
        try {
            const response = await api.post('/auth/login', loginData);
            return response.data;
        } catch (error) {
            throw error.response?.data || 'Giriş hatası';
        }
    },

    // Kullanıcı kayıt
    register: async (registerData) => {
        try {
            const response = await api.post('/auth/register', registerData);
            return response.data;
        } catch (error) {
            throw error.response?.data || 'Kayıt hatası';
        }
    },

    // Çıkış
    logout: () => {
        localStorage.removeItem('user');
        localStorage.removeItem('userRole');
    }
};