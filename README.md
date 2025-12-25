# AnonSnap 📸

Anonymous image sharing platform built with Next.js 15, Supabase, and Cloudinary.

## Features

- 🔐 Google OAuth authentication
- 📸 Anonymous image uploads
- 🛡️ Spam protection (1 image per day per sender)
- ✏️ Username customization
- 🎨 Modern, responsive UI
- ⚡ Real-time updates

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Database & Auth:** Supabase
- **Storage:** Cloudinary
- **Styling:** Tailwind CSS + Shadcn/UI
- **Deployment:** Vercel

## Quick Start

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables (see `.env.example`)
4. Run database migrations in Supabase
5. Start dev server: `npm run dev`

## Deployment

See [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md) for detailed deployment instructions.

## Documentation

- [Setup Guide](./SETUP.md)
- [Database Setup](./DATABASE_SETUP.sql)
- [New Features Setup](./NEW_FEATURES_SETUP_AR.md)
- [Onboarding Setup](./ONBOARDING_SETUP_AR.md)

## License

MIT
