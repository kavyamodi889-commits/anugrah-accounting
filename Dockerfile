# Stage 1: Build React TypeScript frontend
FROM node:20-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Stage 2: Build & Run Node.js TypeScript + Prisma backend
FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache openssl

COPY server/package*.json ./server/
COPY server/prisma ./server/prisma/
RUN npm --prefix server ci
RUN npm --prefix server run prisma:generate

COPY server/ ./server/
RUN npm --prefix server run build

COPY --from=client-build /app/client/dist ./client/dist

ENV NODE_ENV=production
EXPOSE 5000
CMD ["sh", "-c", "npx --prefix server prisma db push --skip-generate && npx --prefix server prisma db seed || true && node server/dist/server.js"]
