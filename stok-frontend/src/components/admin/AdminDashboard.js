import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import ProductManagement from './ProductManagement';
import OcrView from './OcrView';
import { dashboardService } from '../../services/dashboardService';
import { productService } from '../../services/productService';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const location = useLocation();

    return (
        <div className="admin-layout">
            {/* Sidebar - Logo kısmı kaldırıldı */}
            <div className="sidebar">
                <nav className="sidebar-nav" style={{ paddingTop: '2rem' }}>
                    <div className="nav-section">
                        <span className="nav-section-title">Yönetim</span>
                        <MenuItem
                            to="/admin"
                            icon="📊"
                            text="Dashboard"
                            active={location.pathname === '/admin'}
                        />
                        <MenuItem
                            to="/admin/products"
                            icon="📦"
                            text="Ürün Yönetimi"
                            active={location.pathname === '/admin/products'}
                        />
                        <MenuItem
                            to="/admin/ocr"
                            icon="📸"
                            text="Görüntüden Ekle (OCR)"
                            active={location.pathname === '/admin/ocr'}
                        />
                        <MenuItem
                            to="/admin/inventory"
                            icon="📋"
                            text="Envanter"
                            active={location.pathname === '/admin/inventory'}
                        />
                        <MenuItem
                            to="/admin/categories"
                            icon="🏷️"
                            text="Kategoriler"
                            active={location.pathname === '/admin/categories'}
                        />
                    </div>
                </nav>
            </div>

            {/* Main Content */}
            <div className="main-content">
                <Routes>
                    <Route index element={<DashboardHome />} />
                    <Route path="products" element={<ProductManagement />} />
                    <Route path="ocr" element={<OcrView />} />
                    <Route path="inventory" element={<Inventory />} />
                    <Route path="categories" element={<Categories />} />
                </Routes>
            </div>
        </div>
    );
};

const MenuItem = ({ to, icon, text, active }) => (
    <Link
        to={to}
        className={`nav-item ${active ? 'nav-item-active' : ''}`}
    >
        <span className="nav-icon">{icon}</span>
        <span className="nav-text">{text}</span>
    </Link>
);

const DashboardHome = () => {
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalValue: 0,
        activeProducts: 0,
        loading: true
    });

    useEffect(() => {
        loadRealStats();
    }, []);

    const loadRealStats = async () => {
        try {
            // Tüm ürünleri al ve hesapla
            const products = await productService.getAllProducts();

            const totalProducts = products.length;
            const activeProducts = products.filter(p => p.stockQuantity > 0).length;

            const totalValue = products.reduce((sum, product) => {
                return sum + (product.stockQuantity * product.unitPrice);
            }, 0);

            setStats({
                totalProducts,
                totalValue,
                activeProducts,
                loading: false
            });
        } catch (error) {
            console.error('Stats yüklenemedi:', error);
            setStats(prev => ({ ...prev, loading: false }));
        }
    };

    return (
        <div className="dashboard-content">
            <div className="dashboard-header">
                <h1>İSDEMİR Kontrol Paneli</h1>
                <button onClick={loadRealStats} className="refresh-btn">
                    🔄 Verileri Yenile
                </button>
            </div>

            {/* 3 Stats Card */}
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                <StatCard
                    title="Toplam Ürün"
                    value={stats.loading ? "..." : stats.totalProducts}
                    icon="📦"
                    color="blue"
                    description="Sistemdeki tüm ürünler"
                />
                <StatCard
                    title="Stokta Olan"
                    value={stats.loading ? "..." : stats.activeProducts}
                    icon="✅"
                    color="green"
                    description="Stoku bulunan ürünler"
                />
                <StatCard
                    title="Toplam Envanter Değeri"
                    value={stats.loading ? "..." : `₺${Math.round(stats.totalValue).toLocaleString()}`}
                    icon="💰"
                    color="purple"
                    description="Stok toplam değeri"
                />
            </div>

            {/* Sadece Stok Dağılım Grafiği */}
            <div style={{ marginTop: '3rem' }}>
                <div className="widget" style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <h3>📊 Stok Dağılımı</h3>
                    <div className="chart-placeholder">
                        <div style={{ textAlign: 'center', color: '#64748b' }}>
                            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📊</div>
                            <h4 style={{ color: '#cbd5e1', marginBottom: '0.5rem' }}>
                                Stok Durumu Grafiği
                            </h4>
                            <p style={{ marginBottom: '1rem' }}>
                                Ürünlerin stok durumuna göre dağılımı
                            </p>
                            <small style={{
                                backgroundColor: 'rgba(79, 70, 229, 0.1)',
                                color: '#4f46e5',
                                padding: '0.5rem 1rem',
                                borderRadius: '20px',
                                border: '1px solid rgba(79, 70, 229, 0.2)'
                            }}>
                                Grafik yakında eklenecek
                            </small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// StatCard Component
const StatCard = ({ title, value, icon, color, description }) => (
    <div className={`stat-card stat-card-${color}`}>
        <div className="stat-icon-wrapper">
            <div className="stat-icon">{icon}</div>
        </div>
        <div className="stat-content">
            <h3 className="stat-value">{value}</h3>
            <p className="stat-title">{title}</p>
            <small className="stat-description">{description}</small>
        </div>
    </div>
);

// Placeholder Components
const Inventory = () => (
    <div className="page-content">
        <div className="page-header">
            <h1>📋 Envanter Yönetimi</h1>
            <p>Depo ve stok takip sistemi</p>
        </div>
        <div className="placeholder-card">
            <div className="placeholder-icon">📋</div>
            <h3>Envanter Sistemi</h3>
            <p>Bu bölümde şunlar olacak:</p>
            <ul>
                <li>Stok giriş/çıkış kayıtları</li>
                <li>Envanter sayım raporları</li>
                <li>Depo lokasyon yönetimi</li>
                <li>Stok hareket geçmişi</li>
            </ul>
        </div>
    </div>
);

const Categories = () => (
    <div className="page-content">
        <div className="page-header">
            <h1>🏷️ Kategori Yönetimi</h1>
            <p>Ürün kategori sistemi</p>
        </div>
        <div className="placeholder-card">
            <div className="placeholder-icon">🏷️</div>
            <h3>Kategori Sistemi</h3>
            <p>Bu bölümde şunlar olacak:</p>
            <ul>
                <li>Kategori ekleme/düzenleme</li>
                <li>Alt kategori yönetimi</li>
                <li>Kategori bazında raporlar</li>
                <li>Kategori performans analizi</li>
            </ul>
        </div>
    </div>
);

export default AdminDashboard;