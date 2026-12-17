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
CMD ["sh", "-c", "cd /app/server && export DATABASE_URL=\"$(node -e \"const raw=process.env.DATABASE_URL; if(raw){const u=new URL(raw); if(!u.searchParams.has('schema')) u.searchParams.set('schema','anugrah_accounting'); console.log(u.toString());}\")\" && npx prisma db push --skip-generate && npx prisma db seed || true && node dist/server.js"]
