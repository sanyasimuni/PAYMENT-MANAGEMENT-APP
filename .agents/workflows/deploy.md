---
description: How to deploy the full-stack application to Vercel and PostgreSQL
---

# 🚀 Deployment Guide: UnitraPay

Follow these steps to deploy your application to a production-ready environment.

## 1. 🗄️ Database Setup (PostgreSQL)

Vercel requires a managed PostgreSQL database. We recommend **Supabase** or **Neon**.

1. Create a free account on [Supabase.com](https://supabase.com) or [Neon.tech](https://neon.tech).
2. Create a new project.
3. Locate your **Connection String** (Transaction URL). It should look like:
   `postgresql://postgres.xxx:password@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true`
4. Copy this string; you will need it for the next steps.

## 2. 📝 Update Local Configuration

Before pushing to production, update your Prisma configuration:

1. Open `prisma/schema.prisma`.
2. Change the `datasource db` block:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
3. Run `npx prisma generate` to update the Prisma client.

## 3. ☁️ Vercel Deployment

1. **Push your code to GitHub**:
   - Create a private repository.
   - Run `git init`, `git add .`, `git commit -m "Production Readiness"`.
   - Push to your new repository.

2. **Connect to Vercel**:
   - Go to [vercel.com](https://vercel.com) and click **"Add New Project"**.
   - Import your GitHub repository.

3. **Configure Environment Variables**:
   In Vercel's "Environment Variables" section, add:
   - `DATABASE_URL`: (The string from Step 1)
   - `NEXTAUTH_SECRET`: (Generate a random string)
   - `RAZORPAY_KEY_ID`: (Your production key)
   - `RAZORPAY_KEY_SECRET`: (Your production secret)
   - `STRIPE_SECRET_KEY`: (Your production key)
   - `PAYTM_MERCHANT_ID`: (Your production ID)
   - `PAYTM_MERCHANT_KEY`: (Your production key)

4. **Deploy**:
   - Vercel will automatically build and deploy your app.
   - Successful build should show: `Creating an optimized production build... ...DONE`.

## 4. 🏁 Post-Deployment

1. Go to your Vercel Dashboard -> Settings -> Functions.
2. Ensure your region is close to your database (e.g., `us-east-1`).
3. Your app is now LIVE!

---
> [!TIP]
> **Database Migrations**: Vercel handles `prisma generate` and `prisma migrate deploy` automatically if configured in your `install` command, but for the first time, you may need to run `npx prisma db push` locally pointed at your production DB to initialize the schema.
