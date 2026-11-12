# ==============================================================================
# Stage 1: Build React Frontend (stok-frontend)
# ==============================================================================
FROM node:22-alpine AS frontend-build
WORKDIR /frontend
COPY stok-frontend/package*.json ./
RUN npm install --no-audit --no-fund
COPY stok-frontend/ ./
RUN npm run build

# ==============================================================================
# Stage 2: Build Spring Boot Backend + Bundle SPA Static Assets (stok)
# ==============================================================================
FROM maven:3.9-eclipse-temurin-21-alpine AS backend-build
WORKDIR /backend
COPY stok/pom.xml ./
RUN mvn -B dependency:go-offline
COPY stok/src ./src
COPY --from=frontend-build /frontend/dist ./src/main/resources/static
RUN mvn -B -DskipTests package

# ==============================================================================
# Stage 3: Production Runtime (Spring Boot + YOLOv8 OCR Samples)
# ==============================================================================
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app/stok

RUN apk add --no-cache curl && mkdir -p /app/data /app/ocr/samples /app/stok/uploads/temp

COPY --from=backend-build /backend/target/stok-0.0.1-SNAPSHOT.jar /app/stok/app.jar
COPY ocr/run_ocr.py /app/ocr/run_ocr.py
COPY ocr/core /app/ocr/core
COPY ocr/samples /app/ocr/samples

ENV SERVER_PORT=8080 \
    DB_URL="jdbc:h2:file:/app/data/stokdb;MODE=PostgreSQL;AUTO_SERVER=TRUE" \
    DB_USERNAME="sa" \
    DB_PASSWORD="" \
    OCR_SAMPLES_DIR="/app/ocr/samples" \
    OCR_UPLOAD_DIR="/app/stok/uploads/temp" \
    PYTHON_SCRIPT_PATH="/app/ocr/run_ocr.py"

EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=5s --start-period=25s --retries=5 \
    CMD curl -fsS http://127.0.0.1:8080/api/dashboard/health || exit 1

ENTRYPOINT ["java", "-jar", "/app/stok/app.jar"]
