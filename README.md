# UNITRAPAY (Landing + Shell Pages)

This repo contains the SaaS foundation for UNITRAPAY: landing page + real authentication (email/password, OTP, Google-ready), forgot-password flow, and Free/Premium billing (Stripe-ready).

## Requirements

- Node.js installed
- Internet access to install dependencies (first time only)

## Install

PowerShell may block `npm` scripts on Windows. Use Command Prompt commands:

```bat
npm install
```

## Configure env

- Copy `.env.example` to `.env` and set at least `DATABASE_URL` + `APP_SECRET`.
- Optional:
  - SMS OTP + SMS password-reset links: set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`
  - Require phone OTP during signup: set `AUTH_REQUIRE_SIGNUP_OTP="true"`

## Set up database (SQLite dev)

```bat
npm run prisma:push
```

## Run

On Windows, use the provided batch file to bypass PowerShell restrictions:

```bat
run.bat
```

Or using Command Prompt:

```bat
npm run dev
```

Then open the URL displayed in the console (usually `http://localhost:3000`).

## Pages

- `/` Landing page
- `/login` Login (password / OTP / Google)
- `/signup` Sign up
- `/forgot-password` Forgot password (debug link when `AUTH_DEBUG=true`)
- `/reset-password/[token]` Reset password
- `/choose-plan` Free vs Premium
- `/dashboard` Protected dashboard
