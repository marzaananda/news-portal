# Dockerfile untuk Backend NestJS

FROM node:20

WORKDIR /app

# Copy semua file
COPY . .

# Install dependencies
RUN npm ci

# Generate Prisma client
RUN npx prisma generate

# Build aplikasi
RUN npm run build

# Debug: Cek struktur folder
RUN echo "=== All files ===" && ls -la
RUN echo "=== Dist folder ===" && ls -la dist/ || echo "Dist folder not found"
RUN echo "=== Src folder ===" && ls -la src/

# Expose port
EXPOSE 3000

# Jalankan aplikasi (coba langsung dari src jika dist kosong)
CMD ["node", "dist/src/main.js"]