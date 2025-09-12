import React, { useState, useEffect } from 'react';
import { productService } from '../../services/productService';

const ProductManagement = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [message, setMessage] = useState('');
    const [formData, setFormData] = useState({
        productCode: '',
        name: '',
        description: '',
        category: '',
        unitPrice: '',
        stockQuantity: '',
        minimumStock: ''
    });

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        setLoading(true);
        try {
            const data = await productService.getAllProducts();
            setProducts(data);
            setMessage('');
        } catch (error) {
            setMessage('Ürünler yüklenemedi: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            if (editingProduct) {
                await productService.updateProduct(editingProduct.id, formData);
                setMessage('✅ Ürün başarıyla güncellendi!');
            } else {
                await productService.createProduct(formData);
                setMessage('✅ Ürün başarıyla oluşturuldu!');
            }

            resetForm();
            loadProducts();
        } catch (error) {
            setMessage('❌ Hata: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            productCode: product.productCode,
            name: product.name,
            description: product.description || '',
            category: product.category || '',
            unitPrice: product.unitPrice?.toString() || '',
            stockQuantity: product.stockQuantity?.toString() || '',
            minimumStock: product.minimumStock?.toString() || ''
        });
        setShowForm(true);
    };

    const handleDelete = async (id, productName) => {
        if (window.confirm(`"${productName}" ürününü silmek istediğinizden emin misiniz?`)) {
            setLoading(true);
            try {
                await productService.deleteProduct(id);
                setMessage('✅ Ürün başarıyla silindi!');
                loadProducts();
            } catch (error) {
                setMessage('❌ Silme hatası: ' + error.message);
            } finally {
                setLoading(false);
            }
        }
    };

    const resetForm = () => {
        setFormData({
            productCode: '',
            name: '',
            description: '',
            category: '',
            unitPrice: '',
            stockQuantity: '',
            minimumStock: ''
        });
        setEditingProduct(null);
        setShowForm(false);
    };

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0rem' }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '2rem',
                paddingBottom: '1rem',
                borderBottom: '1px solid #334155'
            }}>
                <div>
                    <h1 style={{
                        color: '#f8fafc',
                        fontSize: '2.5rem',
                        fontWeight: '800',
                        margin: 0
                    }}>
                        📦 Ürün Yönetimi
                    </h1>
                    <p style={{
                        color: '#cbd5e1',
                        margin: '0.5rem 0 0 0',
                        fontSize: '1.1rem'
                    }}>
                        İSDEMİR stok sistemi ürün yönetimi
                    </p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    style={{
                        background: showForm ?
                            'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)' :
                            'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                        color: 'white',
                        border: 'none',
                        padding: '1rem 2rem',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        fontWeight: '600',
                        transition: 'all 0.2s ease'
                    }}
                >
                    {showForm ? '❌ İptal' : '➕ Yeni Ürün Ekle'}
                </button>
            </div>

            {/* Mesaj */}
            {message && (
                <div style={{
                    padding: '1rem 1.5rem',
                    marginBottom: '2rem',
                    backgroundColor: message.includes('❌') ? 'rgba(220, 38, 38, 0.1)' : 'rgba(5, 150, 105, 0.1)',
                    border: `1px solid ${message.includes('❌') ? '#dc2626' : '#059669'}`,
                    borderRadius: '8px',
                    color: message.includes('❌') ? '#f87171' : '#10b981',
                    fontWeight: '500'
                }}>
                    {message}
                </div>
            )}

            {/* Form */}
            {showForm && (
                <div style={{
                    background: '#1a1a2e',
                    border: '1px solid #334155',
                    borderRadius: '12px',
                    padding: '2rem',
                    marginBottom: '2rem'
                }}>
                    <h2 style={{
                        color: '#f8fafc',
                        marginBottom: '2rem',
                        fontSize: '1.5rem',
                        fontWeight: '700'
                    }}>
                        {editingProduct ? '✏️ Ürün Düzenle' : '➕ Yeni Ürün Ekle'}
                    </h2>

                    <form onSubmit={handleSubmit}>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                            gap: '1.5rem',
                            marginBottom: '2rem'
                        }}>
                            <FormField
                                label="Ürün Kodu"
                                name="productCode"
                                value={formData.productCode}
                                onChange={handleInputChange}
                                placeholder="Örn: LAP001"
                                required
                            />
                            <FormField
                                label="Ürün Adı"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                placeholder="Örn: Dell Laptop"
                                required
                            />
                            <FormField
                                label="Kategori"
                                name="category"
                                value={formData.category}
                                onChange={handleInputChange}
                                placeholder="Örn: Elektronik"
                            />
                            <FormField
                                label="Birim Fiyat (₺)"
                                name="unitPrice"
                                type="number"
                                step="0.01"
                                value={formData.unitPrice}
                                onChange={handleInputChange}
                                placeholder="0.00"
                                required
                            />
                            <FormField
                                label="Stok Miktarı"
                                name="stockQuantity"
                                type="number"
                                value={formData.stockQuantity}
                                onChange={handleInputChange}
                                placeholder="0"
                                required
                            />
                            <FormField
                                label="Minimum Stok"
                                name="minimumStock"
                                type="number"
                                value={formData.minimumStock}
                                onChange={handleInputChange}
                                placeholder="0"
                            />
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <FormField
                                label="Açıklama"
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                placeholder="Ürün açıklaması..."
                                isTextarea
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    background: loading ? '#6b7280' : 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                                    color: 'white',
                                    border: 'none',
                                    padding: '1rem 2rem',
                                    borderRadius: '8px',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    fontSize: '1rem',
                                    fontWeight: '600',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                {loading ? '⏳ Kaydediliyor...' : (editingProduct ? '💾 Güncelle' : '💾 Kaydet')}
                            </button>

                            <button
                                type="button"
                                onClick={resetForm}
                                style={{
                                    background: '#6b7280',
                                    color: 'white',
                                    border: 'none',
                                    padding: '1rem 2rem',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    fontWeight: '600'
                                }}
                            >
                                🚫 İptal
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Ürün Listesi */}
            <div style={{
                background: '#1a1a2e',
                border: '1px solid #334155',
                borderRadius: '12px',
                overflow: 'hidden'
            }}>
                <div style={{
                    padding: '1.5rem',
                    borderBottom: '1px solid #334155',
                    background: '#16213e'
                }}>
                    <h2 style={{
                        color: '#f8fafc',
                        margin: 0,
                        fontSize: '1.3rem',
                        fontWeight: '700'
                    }}>
                        📋 Ürün Listesi ({products.length})
                    </h2>
                </div>

                {loading ? (
                    <div style={{
                        padding: '3rem',
                        textAlign: 'center',
                        color: '#cbd5e1'
                    }}>
                        ⏳ Yükleniyor...
                    </div>
                ) : products.length === 0 ? (
                    <div style={{
                        padding: '3rem',
                        textAlign: 'center',
                        color: '#64748b'
                    }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
                        <p>Henüz ürün eklenmemiş.</p>
                        <button
                            onClick={() => setShowForm(true)}
                            style={{
                                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                                color: 'white',
                                border: 'none',
                                padding: '0.75rem 1.5rem',
                                borderRadius: '6px',
                                marginTop: '1rem',
                                cursor: 'pointer'
                            }}
                        >
                            ➕ İlk Ürünü Ekle
                        </button>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            fontSize: '0.9rem'
                        }}>
                            <thead>
                            <tr style={{ background: '#0f0f23' }}>
                                <th style={tableHeaderStyle}>Kod</th>
                                <th style={tableHeaderStyle}>Ürün Adı</th>
                                <th style={tableHeaderStyle}>Kategori</th>
                                <th style={tableHeaderStyle}>Fiyat</th>
                                <th style={tableHeaderStyle}>Stok</th>
                                <th style={tableHeaderStyle}>Durum</th>
                                <th style={tableHeaderStyle}>İşlemler</th>
                            </tr>
                            </thead>
                            <tbody>
                            {products.map(product => (
                                <ProductRow
                                    key={product.id}
                                    product={product}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                />
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

// Form Field Component
const FormField = ({ label, name, value, onChange, placeholder, required, type = 'text', step, isTextarea }) => (
    <div>
        <label style={{
            display: 'block',
            marginBottom: '0.5rem',
            fontWeight: '600',
            color: '#f8fafc',
            fontSize: '0.9rem'
        }}>
            {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
        </label>
        {isTextarea ? (
            <textarea
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                rows="3"
                style={inputStyle}
            />
        ) : (
            <input
                type={type}
                step={step}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                style={inputStyle}
            />
        )}
    </div>
);

// Product Row Component
const ProductRow = ({ product, onEdit, onDelete }) => {
    const isLowStock = product.stockQuantity <= (product.minimumStock || 0);
    const isOutOfStock = product.stockQuantity === 0;

    return (
        <tr style={{ borderBottom: '1px solid #334155' }}>
            <td style={tableCellStyle}>
        <span style={{
            fontFamily: 'monospace',
            backgroundColor: '#0f0f23',
            padding: '0.25rem 0.5rem',
            borderRadius: '4px',
            fontSize: '0.8rem'
        }}>
          {product.productCode}
        </span>
            </td>
            <td style={tableCellStyle}>
                <div>
                    <div style={{ fontWeight: 'bold', color: '#f8fafc' }}>
                        {product.name}
                    </div>
                    {product.description && (
                        <div style={{
                            fontSize: '0.8rem',
                            color: '#94a3b8',
                            marginTop: '0.25rem'
                        }}>
                            {product.description.length > 50 ?
                                product.description.substring(0, 50) + '...' :
                                product.description
                            }
                        </div>
                    )}
                </div>
            </td>
            <td style={tableCellStyle}>
        <span style={{
            backgroundColor: '#4f46e5',
            color: 'white',
            padding: '0.25rem 0.75rem',
            borderRadius: '12px',
            fontSize: '0.8rem',
            fontWeight: '500'
        }}>
          {product.category || 'Kategori Yok'}
        </span>
            </td>
            <td style={{...tableCellStyle, textAlign: 'right'}}>
        <span style={{ fontWeight: 'bold', color: '#10b981' }}>
          ₺{product.unitPrice?.toLocaleString()}
        </span>
            </td>
            <td style={{...tableCellStyle, textAlign: 'right'}}>
        <span style={{
            fontWeight: 'bold',
            color: isOutOfStock ? '#ef4444' : isLowStock ? '#f59e0b' : '#10b981'
        }}>
          {product.stockQuantity}
        </span>
            </td>
            <td style={tableCellStyle}>
        <span style={{
            padding: '0.25rem 0.75rem',
            borderRadius: '12px',
            fontSize: '0.8rem',
            fontWeight: '500',
            backgroundColor: isOutOfStock ? 'rgba(239, 68, 68, 0.1)' :
                isLowStock ? 'rgba(245, 158, 11, 0.1)' :
                    'rgba(16, 185, 129, 0.1)',
            color: isOutOfStock ? '#ef4444' : isLowStock ? '#f59e0b' : '#10b981'
        }}>
          {isOutOfStock ? '🔴 Tükendi' : isLowStock ? '🟡 Kritik' : '🟢 Normal'}
        </span>
            </td>
            <td style={tableCellStyle}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                        onClick={() => onEdit(product)}
                        style={{
                            background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                            color: 'white',
                            border: 'none',
                            padding: '0.5rem 1rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: '500'
                        }}
                    >
                        ✏️ Düzenle
                    </button>
                    <button
                        onClick={() => onDelete(product.id, product.name)}
                        style={{
                            background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                            color: 'white',
                            border: 'none',
                            padding: '0.5rem 1rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: '500'
                        }}
                    >
                        🗑️ Sil
                    </button>
                </div>
            </td>
        </tr>
    );
};

// Styles
const inputStyle = {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #475569',
    borderRadius: '6px',
    fontSize: '1rem',
    boxSizing: 'border-box',
    background: '#0f0f23',
    color: '#f8fafc',
    transition: 'border-color 0.2s ease'
};

const tableHeaderStyle = {
    padding: '1rem',
    textAlign: 'left',
    fontWeight: '700',
    color: '#f8fafc',
    fontSize: '0.9rem',
    borderBottom: '1px solid #334155'
};

const tableCellStyle = {
    padding: '1rem',
    color: '#cbd5e1',
    verticalAlign: 'top'
};

export default ProductManagement;