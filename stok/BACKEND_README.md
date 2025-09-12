# İSDEMİR Stok Yönetim Sistemi - Backend (Spring Boot)

Bu doküman yalnızca backend (Spring Boot) modülüne aittir. Tam proje için repo kökündeki `README.md` dosyasına bakın.

## Özeti
- Java 21, Spring Boot 3.5
- Spring Web, Spring Data JPA (Hibernate), Validation
- PostgreSQL 15
- Basit CRUD (Ürünler), Auth (register/login), Dashboard istatistikleri
- CORS: `http://localhost:3000` ve `http://localhost:3001` izinli

## Kurulum
1) Gereksinimler
- Java 21
- Maven (veya `mvnw` wrapper)
- PostgreSQL 15

2) Veritabanı
- `stokdb` isminde veritabanı oluşturun
- İster elle tablo oluşturun, ister otomatik şema için `ddl-auto=update` kullanın

3) `src/main/resources/application.properties`
```
spring.datasource.url=jdbc:postgresql://localhost:5432/stokdb
spring.datasource.username=postgres
spring.datasource.password=postgres
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

## Çalıştırma
```
./mvnw spring-boot:run
```
- Uygulama: `http://localhost:8080`

## API Uçları
Base: `http://localhost:8080/api`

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
- POST `/api/auth/register` → `{ username, password, email }` (rol: USER)
- POST `/api/auth/login` → Yanıt `{ success, username, role, message }`

Dashboard (`/dashboard`)
- GET `/api/dashboard/stats` → Toplam ürün, aktif ürün, toplam envanter değeri vb.

## CORS
- Global `CorsConfig` ile `http://localhost:3000` ve `http://localhost:3001` izinlidir.

## Notlar
- Basitleştirilmiş proje: Spring Security bağımlılığı kaldırıldı. Prod için JWT/Session önerilir.
- `productCode` benzersiz olmalıdır (unique).
