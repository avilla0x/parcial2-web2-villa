# Dockerfile — imagen del gateway
FROM node:24-alpine
WORKDIR /app
# Primero las dependencias, después el código
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 4000
CMD ["node", "src/server.js"]
