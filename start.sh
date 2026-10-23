#!/bin/bash
# ISDEMIR - Stok Yonetim Sistemi - Tek Tus Baslatici

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo ""
echo "============================================"
echo " ISDEMIR - Stok Yonetim Sistemi Baslatiliyor"
echo "============================================"
echo ""

# 1) PostgreSQL kontrol
echo -e "[1/3] PostgreSQL kontrol ediliyor..."
if command -v pg_isready &> /dev/null; then
    pg_isready -h localhost -p 5432 &> /dev/null
    if [ $? -ne 0 ]; then
        echo -e "${YELLOW}[!] PostgreSQL calismiyorsa lutfen once baslatin.${NC}"
    fi
fi
echo -e "${GREEN}[OK]${NC} PostgreSQL kontrol edildi."
echo ""

# 2) Backend baslat
echo "[2/3] Spring Boot Backend baslatiliyor (port 8080)..."
cd "$PROJECT_DIR/stok"
./mvnw spring-boot:run &
BACKEND_PID=$!
echo -e "${GREEN}[OK]${NC} Backend baslatildi (PID: $BACKEND_PID)"
echo ""

# Backend'in hazir olmasini bekle
echo "     Backend hazir olana kadar bekleniyor..."
sleep 12

# 3) Frontend baslat
echo "[3/3] React Frontend baslatiliyor (port 3000)..."
cd "$PROJECT_DIR/stok-frontend"
npm run dev &
FRONTEND_PID=$!
echo -e "${GREEN}[OK]${NC} Frontend baslatildi (PID: $FRONTEND_PID)"
echo ""

sleep 3

echo ""
echo "============================================"
echo " Tum servisler baslatildi!"
echo "============================================"
echo ""
echo " Backend:  http://localhost:8080"
echo " Frontend: http://localhost:3000"
echo ""
echo " Kapatmak icin CTRL+C basin."
echo "============================================"
echo ""

# PID'leri kaydet (stop.sh icin)
echo "$BACKEND_PID" > "$PROJECT_DIR/.pids"
echo "$FRONTEND_PID" >> "$PROJECT_DIR/.pids"

# CTRL+C ile temizlik
trap "echo ''; echo 'Servisler durduruluyor...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; rm -f $PROJECT_DIR/.pids; echo 'Tamamlandi.'; exit 0" SIGINT SIGTERM

# Bekle
wait
