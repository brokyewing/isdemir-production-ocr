import api from './api';

export const dashboardService = {
    // Dashboard tüm istatistikleri
    getStats: async () => {
        try {
            console.log('Dashboard stats API çağrısı yapılıyor...');
            const response = await api.get('/dashboard/stats');
            console.log('Dashboard stats response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Dashboard stats error:', error);

            // Fallback değerler
            return {
                totalProducts: 0,
                totalCategories: 0,
                totalValue: 0,
                activeProducts: 0
            };
        }
    },

    // Kritik stok sayısı
    getLowStockCount: async () => {
        try {
            const response = await api.get('/dashboard/low-stock-count');
            return response.data;
        } catch (error) {
            console.error('Low stock count error:', error);
            return 0;
        }
    },

    // Toplam stok değeri
    getTotalValue: async () => {
        try {
            const response = await api.get('/dashboard/total-value');
            return response.data;
        } catch (error) {
            console.error('Total value error:', error);
            return 0;
        }
    }
};