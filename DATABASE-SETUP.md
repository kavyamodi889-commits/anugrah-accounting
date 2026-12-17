# Database Setup Guide (PostgreSQL + Prisma)

## Prerequisites
- PostgreSQL 14+ (local or managed on Render / Neon / Railway / Supabase)

## Setup Steps
1. Create database `anugrah_accounting`.
2. Set `DATABASE_URL` in `server/.env`:
   ```env
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/anugrah_accounting"
   ```
3. Generate Prisma Client & apply schema:
   ```bash
   cd server
   npx prisma generate
   npx prisma db push
   npm run prisma:seed
   ```
4. For production deployments, use `npx prisma migrate deploy`.
