# CineScope Tracker

Production-style media tracker built with React + Vite + Tailwind + Firebase + TMDB.

## Features

- Email/password auth with persistent sessions
- Protected routes for all app pages except login
- Dashboard with:
  - Upcoming horizontal row
  - Trending horizontal row
  - Infinite top-rated discovery feed
- Movie discovery and tracking
- Series detail page with season expansion and episode-level watched tracking
- User-specific wishlist and watched lists
- YouTube playlist saver with metadata + thumbnail
- History log of user actions with timestamps
- Firestore realtime sync for all user data

## Routes

- /login
- /
- /movies
- /series/:id
- /wishlist
- /watched
- /youtube
- /history

## Environment Variables

Create .env file from .env.example:

- VITE_FIREBASE_API_KEY
- VITE_FIREBASE_AUTH_DOMAIN
- VITE_FIREBASE_PROJECT_ID
- VITE_FIREBASE_STORAGE_BUCKET
- VITE_FIREBASE_MESSAGING_SENDER_ID
- VITE_FIREBASE_APP_ID
- VITE_TMDB_API_KEY

## Local Run

1. npm install
2. npm run dev
3. npm run build

## Firebase Setup

1. Enable Email/Password provider in Firebase Authentication.
2. Create Firestore database in production mode.
3. Deploy security rules from firestore.rules.

## Firestore Data Model

- users/{uid}
- users/{uid}/wishlist/{mediaType_mediaId}
- users/{uid}/watched/{mediaType_mediaId}
- users/{uid}/history/{autoId}
- users/{uid}/youtube/{autoId}
- users/{uid}/seriesProgress/{seriesId}

## Vercel Deployment

1. Import repository into Vercel.
2. Set framework preset to Vite.
3. Add all VITE_* env vars in Vercel project settings.
4. Build command: npm run build
5. Output directory: dist
6. Deploy.

SPA rewrites are configured in vercel.json.
