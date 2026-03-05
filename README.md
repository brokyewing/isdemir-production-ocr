# İSDEMİR Stok Yönetim Sistemi (Backend + Frontend)

Modern, basit ve staj defterine uygun şekilde tasarlanmış bir stok yönetim uygulaması.
- Backend: Java Spring Boot 3.5 (REST API, PostgreSQL, JPA)
- Frontend: React 18 (Admin & User panelleri, Context API, Axios, Router)

## İçindekiler
- Proje Yapısı
- Gereksinimler
- Hızlı Başlangıç (Backend + Frontend)
- Ortam Değişkenleri
- API Özet (CRUD, Auth, Dashboard)
- Geliştirme Notları (CORS, Güvenlik)
- Sık Karşılaşılan Hatalar

## Proje Yapısı
```
repo-root/
├─ stok/                     # Spring Boot backend
└─ stok-frontend/            # React frontend
```

## Gereksinimler
- Java 21
- Maven (veya proje içindeki `mvnw` wrapper)
- Node.js 18+ (veya Docker ile Node çalıştırma)
- PostgreSQL 15

## Hızlı Başlangıç
1) Veritabanı
- `stokdb` veritabanını oluşturun
- İsterseniz tabloları elle kurun; basit geliştirme için `ddl-auto=update` aktif olabilir

2) Backend
```
cd stok
./mvnw spring-boot:run
```
- Servis: `http://localhost:8080`

3) Frontend
```
cd stok-frontend
npm install
npm start
```
- UI: `http://localhost:3000`

## Ortam Değişkenleri
- Frontend `.env` (opsiyonel):
```
REACT_APP_API_BASE=http://localhost:8080/api
```

## API Özet
Base URL: `http://localhost:8080/api`

Ürünler (`/products`)
- GET `/api/products` → Tüm ürünler
- GET `/api/products/{id}` → Tek ürün
- POST `/api/products` → Ürün oluştur
- PUT `/api/products/{id}` → Ürün güncelle
- DELETE `/api/products/{id}` → Ürün sil

Örnek JSON (POST/PUT):
```
{
  "productCode": "LAP001",
  "name": "Dell Laptop",
  "description": "15 inç",
  "category": "Elektronik",
  "unitPrice": 15000.50,
  "stockQuantity": 5,
  "minimumStock": 2
}
```

Auth (`/auth`)
- POST `/api/auth/register` → `{ username, password, email }` (rol otomatik USER)
- POST `/api/auth/login` → Yanıt `{ success, username, role, message }`

Dashboard (`/dashboard`)
- GET `/api/dashboard/stats` → Toplam ürün, aktif ürün, toplam envanter değeri vb.

## Geliştirme Notları
- CORS: `http://localhost:3000` ve `http://localhost:3001` izinli (global `CorsConfig`)
- Basitlik için Spring Security kaldırıldı. Üretimde JWT/Session ekleyin, Context sadece UI state için kullanılmalı.

## Sık Karşılaşılan Hatalar
- `relation "products" does not exist`: Tablo yok. `ddl-auto=update` veya manuel kurulum yapın
- `duplicate key value ... product_code_key`: `productCode` benzersiz olmalı
- `npm is not recognized`: Node.js kurulu değil; Node’u yükleyin veya Docker ile çalıştırın
- `401 Unauthorized`: Security eklendiğinde tüm uçlar korunur; bu projede kaldırıldı

---
Yalnızca backend için ayrıntılı dokümantasyon: `BACKEND_README.md`.

# isdemir-production-ocr
