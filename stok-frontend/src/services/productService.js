import api from './api';

export const productService = {
    // Yeni ürün oluştur
    createProduct: async (productData) => {
        try {
            console.log('Gönderilen veri:', productData);
            const response = await api.post('/products', productData);
            console.log('API Response:', response);
            return response.data;
        } catch (error) {
            console.error('API Error:', error);
            console.error('Error Response:', error.response);

            if (error.response) {
                throw new Error(`API Hatası: ${error.response.status} - ${error.response.data || 'Bilinmeyen hata'}`);
            } else if (error.request) {
                throw new Error('Sunucuya erişilemiyor. Backend çalışıyor mu?');
            } else {
                throw new Error(`Hata: ${error.message}`);
            }
        }
    },

    // Tüm ürünleri getir
    getAllProducts: async () => {
        try {
            const response = await api.get('/products');
            return response.data;
        } catch (error) {
            console.error('Get products error:', error);
            if (error.response) {
                throw new Error(`Ürünler getirilemedi: ${error.response.status}`);
            }
            throw new Error('Ürünler getirilemedi: Bağlantı hatası');
        }
    },

    getProductById: async (id) => {
        try {
            const response = await api.get(`/products/${id}`);
            return response.data;
        } catch (error) {
            throw new Error('Ürün bulunamadı');
        }
    },

    updateProduct: async (id, productData) => {
        try {
            const response = await api.put(`/products/${id}`, productData);
            return response.data;
        } catch (error) {
            throw new Error('Ürün güncellenemedi');
        }
    },

    deleteProduct: async (id) => {
        try {
            await api.delete(`/products/${id}`);
            return true;
        } catch (error) {
            throw new Error('Ürün silinemedi');
        }
    },

    searchProducts: async (name) => {
        try {
            const response = await api.get(`/products/search?name=${name}`);
            return response.data;
        } catch (error) {
            throw new Error('Arama yapılamadı');
        }
    },

    getProductsByCategory: async (category) => {
        try {
            const response = await api.get(`/products/category/${category}`);
            return response.data;
        } catch (error) {
            throw new Error('Kategori bulunamadı');
        }
    },

    updateStock: async (id, quantity) => {
        try {
            const response = await api.put(`/products/${id}/stock?quantity=${quantity}`);
            return response.data;
        } catch (error) {
            throw new Error('Stok güncellenemedi');
        }
    },

    getCategories: async () => {
        try {
            const response = await api.get('/products/categories');
            return response.data;
        } catch (error) {
            throw new Error('Kategoriler getirilemedi');
        }
    },

    getTotalCount: async () => {
        try {
            const response = await api.get('/products/count');
            return response.data;
        } catch (error) {
            throw new Error('Sayım yapılamadı');
        }
    }
};