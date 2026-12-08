# Dockerfile — imagen del core
FROM node:24-alpine
WORKDIR /app
# 1. Primero lo que define las dependencias: si solo cambia el código, Docker reutiliza esta capa.
#    prisma/ y prisma7.config.ts van aquí porque el postinstall corre "prisma generate"
COPY package.json package-lock.json prisma7.config.ts ./
COPY prisma ./prisma
RUN npm ci
# 2. Ahora el código, y el cliente de Prisma generado dentro de la imagen
COPY . .
RUN npx prisma generate
EXPOSE 4001
# 3. Aplica las migraciones pendientes y arranca
CMD ["sh", "-c", "npx prisma migrate deploy && exec node src/server.js"]
