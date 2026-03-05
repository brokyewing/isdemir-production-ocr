import React, { useState } from 'react';
import { productService } from '../../services/productService';
import './AdminDashboard.css';

const OcrView = () => {
    const [file, setFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setReaderPreview(selectedFile);
            setResult(null);
            setError(null);
        }
    };

    const setReaderPreview = (file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreviewUrl(reader.result);
        };
        reader.readAsDataURL(file);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile && droppedFile.type.startsWith('image/')) {
            setFile(droppedFile);
            setReaderPreview(droppedFile);
            setResult(null);
            setError(null);
        }
    };

    const processImage = async () => {
        if (!file) {
            setError('Lütfen önce bir fotoğraf seçin.');
            return;
        }

        setLoading(true);
        setError(null);
        setResult(null);

        const formData = new FormData();
        formData.append('image', file);

        try {
            // Using absolute URL to ensure it reaches the backend correctly
            const response = await fetch('http://localhost:8080/api/ocr/process', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || 'Sunucu hatası oluştu');
            }

            const data = await response.json();

            if (data.success) {
                const mappedResults = data.detectedNumbers.map(num => ({ text: num, selected: true }));
                setResult(mappedResults);
            } else {
                throw new Error(data.error || 'İşlem başarısız');
            }

        } catch (err) {
            setError(err.message || 'Görsel işlenirken bir hata oluştu.');
        } finally {
            setLoading(false);
        }
    };

    const toggleSelection = (index) => {
        const newResult = [...result];
        newResult[index].selected = !newResult[index].selected;
        setResult(newResult);
    };

    const handleSaveToDatabase = async () => {
        if (!result || result.filter(item => item.selected).length === 0) return;

        setLoading(true);
        let successCount = 0;
        let failCount = 0;

        try {
            // Sizin isteğinize göre her 'XX XX' (ikili betik) için bir ürün eklenecek
            for (const item of result) {
                if (!item.selected) continue;

                // Rakamları ayırmak isterseniz string manipülasyonu yapabilirsiniz,
                // ama doğrudan '0000 0000' veya '0001 0001' formatında geldiyse direkt kullanabiliriz.
                const productCode = item.text;
                const productName = item.text;

                const newProduct = {
                    productCode: productCode,
                    name: productName,
                    description: 'slab',
                    category: 'slab',
                    unitPrice: 1.0,
                    stockQuantity: 1,
                    minimumStock: 1
                };

                try {
                    await productService.createProduct(newProduct);
                    successCount++;
                } catch (err) {
                    console.error('Ürün eklenemedi:', newProduct, err);
                    failCount++;
                }
            }

            alert(`Kayıt tamamlandı! ${successCount} adet Slab envantere başarıyla eklendi.` + (failCount > 0 ? ` (${failCount} adet hata)` : ''));

            // Temizle
            setResult(null);
            setFile(null);
            setPreviewUrl(null);
        } catch (error) {
            alert('Kaydetme sırasında genel bir hata oluştu.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-content">
            <div className="page-header">
                <h1>📸 Görüntüden Stok Ekle (OCR)</h1>
                <p>Ürün veya kütük üzerindeki numaraları fotoğraftan otomatik tanıyın</p>
            </div>

            <div className="stats-grid" style={{ gridTemplateColumns: '1fr', maxWidth: '800px', margin: '0 auto' }}>
                <div className="widget" style={{ padding: '2rem' }}>

                    {/* Yükleme Alanı */}
                    <div
                        onDrop={handleDrop}
                        onDragOver={(e) => e.preventDefault()}
                        style={{
                            border: '2px dashed #4f46e5',
                            borderRadius: '12px',
                            padding: '3rem',
                            textAlign: 'center',
                            backgroundColor: 'rgba(79, 70, 229, 0.05)',
                            cursor: 'pointer',
                            marginBottom: '2rem',
                            position: 'relative'
                        }}
                    >
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            style={{
                                position: 'absolute',
                                top: 0, left: 0, width: '100%', height: '100%',
                                opacity: 0, cursor: 'pointer'
                            }}
                        />

                        {!previewUrl ? (
                            <div>
                                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📤</div>
                                <h3>Fotoğraf Yükle veya Sürükle</h3>
                                <p style={{ color: '#64748b' }}>Sistem üzerindeki yazıları otomatik tanıyacaktır.</p>
                            </div>
                        ) : (
                            <div>
                                <img
                                    src={previewUrl}
                                    alt="Önizleme"
                                    style={{ maxHeight: '300px', maxWidth: '100%', borderRadius: '8px' }}
                                />
                                <p style={{ marginTop: '1rem', color: '#4f46e5', fontWeight: 'bold' }}>
                                    Değiştirmek için tıklayın
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Hata Mesajı */}
                    {error && (
                        <div style={{ padding: '1rem', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '8px', marginBottom: '1.5rem' }}>
                            <span style={{ marginRight: '0.5rem' }}>❌</span> {error}
                        </div>
                    )}

                    {/* İşlem Butonu */}
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <button
                            onClick={processImage}
                            disabled={!file || loading}
                            style={{
                                padding: '1rem 3rem',
                                fontSize: '1.2rem',
                                backgroundColor: loading ? '#94a3b8' : '#4f46e5',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: loading || !file ? 'not-allowed' : 'pointer',
                                fontWeight: 'bold',
                                boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)'
                            }}
                        >
                            {loading ? '⏳ İşleniyor...' : '🔍 Numaraları Oku'}
                        </button>
                    </div>

                    {/* Sonuç Alanı */}
                    {result && (
                        <div style={{
                            padding: '2rem',
                            backgroundColor: '#f0fdf4',
                            border: '1px solid #bbf7d0',
                            borderRadius: '12px',
                            textAlign: 'center'
                        }}>
                            <h3 style={{ color: '#166534', marginBottom: '1rem' }}>✅ Tespit Edilen Numaralar</h3>

                            <div style={{
                                display: 'flex', flexDirection: 'column', gap: '0.8rem', width: '100%', maxWidth: '400px', margin: '0 auto', marginBottom: '2rem'
                            }}>
                                {result.map((item, idx) => (
                                    <label key={idx} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        backgroundColor: item.selected ? 'white' : '#f8fafc',
                                        padding: '1rem 1.5rem',
                                        borderRadius: '8px',
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                        cursor: 'pointer',
                                        border: item.selected ? '2px solid #22c55e' : '1px solid #e2e8f0',
                                        transition: 'all 0.2s'
                                    }}>
                                        <span style={{
                                            fontSize: '1.5rem',
                                            fontWeight: 'bold',
                                            color: item.selected ? '#15803d' : '#94a3b8',
                                            textDecoration: item.selected ? 'none' : 'line-through'
                                        }}>
                                            {item.text}
                                        </span>
                                        <input
                                            type="checkbox"
                                            checked={item.selected}
                                            onChange={() => toggleSelection(idx)}
                                            style={{ width: '24px', height: '24px', cursor: 'pointer', accentColor: '#22c55e' }}
                                        />
                                    </label>
                                ))}
                            </div>

                            <button
                                onClick={handleSaveToDatabase}
                                disabled={result.filter(item => item.selected).length === 0}
                                style={{
                                    padding: '0.75rem 2rem',
                                    backgroundColor: result.filter(item => item.selected).length === 0 ? '#9ca3af' : '#16a34a',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: result.filter(item => item.selected).length === 0 ? 'not-allowed' : 'pointer',
                                    fontWeight: 'bold'
                                }}
                            >
                                💾 Seçili Olanları Envantere Kaydet
                            </button>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default OcrView;
