import React, { useState, useEffect } from 'react';
import { productService } from '../../services/productService';
import { useAuth } from '../../context/AuthContext';

const UserDashboard = () => {
    const { user } = useAuth();
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        let filtered = products;

        if (searchTerm) {
            filtered = filtered.filter(product =>
                product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.productCode.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (selectedCategory) {
            filtered = filtered.filter(product => product.category === selectedCategory);
        }

        setFilteredProducts(filtered);
    }, [products, searchTerm, selectedCategory]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [productsData, categoriesData] = await Promise.all([
                productService.getAllProducts(),
                productService.getCategories()
            ]);
            setProducts(productsData);
            setCategories(categoriesData);
        } catch (error) {
            console.error('Veriler yüklenemedi:', error);
        } finally {
            setLoading(false);
        }
    };

    const clearFilters = () => {
        setSearchTerm('');
        setSelectedCategory('');
    };

    return (
        <div style={{
            padding: '2rem',
            background: 'transparent',
            minHeight: '100vh',
            backdropFilter: 'blur(2px)'
        }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                {}

                {/* Arama ve Filtre */}
                <div style={{
                    background: 'rgba(26, 26, 46, 0.8)',
                    backdropFilter: 'blur(15px)',
                    border: '1px solid rgba(51, 65, 85, 0.6)',
                    borderRadius: '12px',
                    padding: '1.5rem',
                    marginBottom: '2rem'
                }}>
                    <h3 style={{
                        color: '#f8fafc',
                        marginBottom: '1rem',
                        fontSize: '1.2rem',
                        fontWeight: '600'
                    }}>
                        🔍 Ürün Arama ve Filtreleme
                    </h3>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                        gap: '1rem',
                        alignItems: 'end'
                    }}>
                        <div>
                            <label style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                color: '#cbd5e1',
                                fontSize: '0.9rem',
                                fontWeight: '500'
                            }}>
                                Ürün Ara:
                            </label>
                            <input
                                type="text"
                                placeholder="Ürün adı veya kodu ara..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    border: '1px solid rgba(71, 85, 105, 0.6)',
                                    borderRadius: '6px',
                                    background: 'rgba(15, 15, 35, 0.8)',
                                    backdropFilter: 'blur(10px)',
                                    color: '#f8fafc',
                                    fontSize: '1rem',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <div>
                            <label style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                color: '#cbd5e1',
                                fontSize: '0.9rem',
                                fontWeight: '500'
                            }}>
                                Kategori:
                            </label>
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    border: '1px solid rgba(71, 85, 105, 0.6)',
                                    borderRadius: '6px',
                                    background: 'rgba(15, 15, 35, 0.8)',
                                    backdropFilter: 'blur(10px)',
                                    color: '#f8fafc',
                                    fontSize: '1rem',
                                    boxSizing: 'border-box'
                                }}
                            >
                                <option value="">Tüm Kategoriler</option>
                                {categories.map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                        </div>

                        <button
                            onClick={clearFilters}
                            style={{
                                background: 'rgba(107, 114, 128, 0.8)',
                                backdropFilter: 'blur(10px)',
                                color: 'white',
                                border: 'none',
                                padding: '0.75rem 1.5rem',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                fontWeight: '500'
                            }}
                        >
                            🧹 Temizle
                        </button>
                    </div>

                    <div style={{
                        marginTop: '1rem',
                        color: '#64748b',
                        fontSize: '0.9rem'
                    }}>
                        {filteredProducts.length} ürün gösteriliyor
                        {(searchTerm || selectedCategory) && ` (${products.length} toplam)`}
                    </div>
                </div>

                {/* Ürün Grid */}
                {loading ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '3rem',
                        color: '#cbd5e1'
                    }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⏳</div>
                        <p>Ürünler yükleniyor...</p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '3rem',
                        background: 'rgba(26, 26, 46, 0.8)',
                        backdropFilter: 'blur(15px)',
                        borderRadius: '12px',
                        border: '1px solid rgba(51, 65, 85, 0.6)'
                    }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
                        <h3 style={{ color: '#f8fafc', marginBottom: '0.5rem' }}>
                            {searchTerm || selectedCategory ? 'Arama sonucu bulunamadı' : 'Henüz ürün yok'}
                        </h3>
                        <p style={{ color: '#cbd5e1' }}>
                            {searchTerm || selectedCategory ?
                                'Farklı arama kriterleri deneyin' :
                                'Admin tarafından ürün eklenmesini bekleyin'
                            }
                        </p>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
                        gap: '1.5rem'
                    }}>
                        {filteredProducts.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

// Product Card Component
const ProductCard = ({ product }) => {
    const isLowStock = product.stockQuantity <= (product.minimumStock || 0);
    const isOutOfStock = product.stockQuantity === 0;

    return (
        <div style={{
            background: 'rgba(26, 26, 46, 0.8)',
            backdropFilter: 'blur(15px)',
            border: '1px solid rgba(51, 65, 85, 0.6)',
            borderRadius: '12px',
            padding: '1.5rem',
            transition: 'all 0.2s ease',
            cursor: 'pointer'
        }}
             onMouseOver={(e) => {
                 e.currentTarget.style.transform = 'translateY(-4px)';
                 e.currentTarget.style.boxShadow = '0 10px 25px -5px rgba(0, 0, 0, 0.6)';
                 e.currentTarget.style.borderColor = 'rgba(79, 70, 229, 0.8)';
                 e.currentTarget.style.background = 'rgba(37, 37, 69, 0.9)';
             }}
             onMouseOut={(e) => {
                 e.currentTarget.style.transform = 'translateY(0)';
                 e.currentTarget.style.boxShadow = 'none';
                 e.currentTarget.style.borderColor = 'rgba(51, 65, 85, 0.6)';
                 e.currentTarget.style.background = 'rgba(26, 26, 46, 0.8)';
             }}
        >
            {/* Ürün Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '1rem'
            }}>
                <div>
                    <h3 style={{
                        color: '#f8fafc',
                        margin: '0 0 0.5rem 0',
                        fontSize: '1.2rem',
                        fontWeight: '700'
                    }}>
                        {product.name}
                    </h3>
                    <span style={{
                        backgroundColor: 'rgba(15, 15, 35, 0.8)',
                        backdropFilter: 'blur(10px)',
                        color: '#4f46e5',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '12px',
                        fontSize: '0.8rem',
                        fontFamily: 'monospace',
                        fontWeight: '600'
                    }}>
                        {product.productCode}
                    </span>
                </div>

                {/* Stok Durumu Badge */}
                <span style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '20px',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                    backgroundColor: isOutOfStock ? 'rgba(239, 68, 68, 0.15)' :
                        isLowStock ? 'rgba(245, 158, 11, 0.15)' :
                            'rgba(16, 185, 129, 0.15)',
                    backdropFilter: 'blur(10px)',
                    color: isOutOfStock ? '#ef4444' : isLowStock ? '#f59e0b' : '#10b981',
                    border: `1px solid ${isOutOfStock ? 'rgba(239, 68, 68, 0.3)' : isLowStock ? 'rgba(245, 158, 11, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`
                }}>
                    {isOutOfStock ? '🔴 Tükendi' : isLowStock ? '🟡 Kritik' : '🟢 Mevcut'}
                </span>
            </div>

            {/* Ürün Detayları */}
            <div style={{ marginBottom: '1rem' }}>
                {product.category && (
                    <p style={{
                        color: '#cbd5e1',
                        margin: '0 0 0.5rem 0',
                        fontSize: '0.9rem'
                    }}>
                        <strong>Kategori:</strong> {product.category}
                    </p>
                )}

                <p style={{
                    color: '#10b981',
                    margin: '0 0 0.5rem 0',
                    fontSize: '1.1rem',
                    fontWeight: '700'
                }}>
                    <strong>Fiyat:</strong> ₺{product.unitPrice?.toLocaleString()}
                </p>

                <p style={{
                    color: isOutOfStock ? '#ef4444' : '#cbd5e1',
                    margin: '0 0 0.5rem 0',
                    fontSize: '1rem',
                    fontWeight: '600'
                }}>
                    <strong>Stok:</strong> {product.stockQuantity} adet
                    {product.minimumStock && ` (Min: ${product.minimumStock})`}
                </p>
            </div>

            {/* Açıklama */}
            {product.description && (
                <div style={{
                    marginTop: '1rem',
                    padding: '1rem',
                    background: 'rgba(15, 15, 35, 0.8)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '8px',
                    border: '1px solid rgba(51, 65, 85, 0.6)'
                }}>
                    <p style={{
                        color: '#94a3b8',
                        fontSize: '0.9rem',
                        margin: 0,
                        lineHeight: '1.5'
                    }}>
                        {product.description}
                    </p>
                </div>
            )}

            {/* Toplam Değer */}
            <div style={{
                marginTop: '1rem',
                padding: '1rem',
                background: 'rgba(79, 70, 229, 0.1)',
                backdropFilter: 'blur(10px)',
                borderRadius: '8px',
                border: '1px solid rgba(79, 70, 229, 0.3)',
                textAlign: 'center'
            }}>
                <span style={{
                    color: '#4f46e5',
                    fontSize: '1.1rem',
                    fontWeight: '700'
                }}>
                    Toplam Değer: ₺{((product.stockQuantity || 0) * (product.unitPrice || 0)).toLocaleString()}
                </span>
            </div>
        </div>
    );
};

export default UserDashboard;