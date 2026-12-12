# Social Feed

A full-stack social app built with Next.js. Users sign in, post text and images, follow other users, and see a feed of posts from the people they follow. Likes, comments, and notifications are included.

**Live demo:** https://social-feed-lake.vercel.app
**Demo video:** [your-video-link]

## Features

- Authentication with Clerk (email and GitHub sign-in)
- Text and image posts, with images uploaded directly to Supabase Storage
- Follow and unfollow, with follower and following counts
- A home feed of your posts and posts from people you follow
- Cursor-based "Load more" pagination
- Likes with optimistic updates
- Comments on a dedicated post page
- Notifications for likes, comments, and follows, with an unread badge
- User profiles and a people directory

## Tech Stack

- **Framework:** Next.js 16 (App Router), React, TypeScript
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL on Supabase, accessed with Prisma
- **File storage:** Supabase Storage, using signed upload URLs
- **Authentication:** Clerk
- **Validation:** Zod
- **Hosting:** Vercel

## Architecture

```
Browser
  │
  ├── Clerk (sign-in, session)
  │
  ├── Server Actions (createPost, toggleLike, addComment, toggleFollow, ...)
  │       │
  │       ├── Prisma ──► Supabase Postgres
  │       └── Supabase Storage (signed upload URLs)
  │
  └── Server Components (home feed, profiles, post pages, notifications)
          │
          └── Prisma ──► Supabase Postgres
```

Pages are server components that query the database directly. Writes go through Server Actions, which check the signed-in user on the server before changing any data.

## Design Decisions

### Feed: pull on read

The home feed is built at request time. The app reads the current user's follows, then queries posts from those authors plus the user's own posts. This keeps writes cheap and the data always current.

The tradeoff is that query cost grows with the number of follows. At larger scale, I would switch to precomputed timelines (fan-out on write), where each new post is copied into the timelines of the author's followers. That makes reads cheap but writes more expensive, so it suits feeds that are read far more often than they are written.

### Pagination: cursor on (createdAt, id)

Offset pagination skips or repeats posts when new ones arrive during browsing. The feed uses a cursor made of `createdAt` and `id`. The `id` breaks ties when two posts share a timestamp, so every post appears exactly once. Each page fetches one extra row to tell whether another page exists.

### Denormalized counts

`likeCount` and `commentCount` live on each post, so feeds show counts without counting rows. Each like or comment updates the count in the same transaction as the row it creates or deletes, so the count can't drift from the actual rows.

### Unique constraints

Likes and follows have unique constraints on the user and target pair. Double-clicks or repeated requests can't create duplicate rows, because the database rejects them.

### Clerk ID as the user key

Each Clerk user ID is stored as the primary key of the `User` table. The app creates the database row on first sign-in with an upsert, so repeated sign-ins never create duplicates.

## Security

- **Server-side identity:** Server Actions take the author from the Clerk session, never from form data, so a user can't post or like as someone else.
- **Route protection:** Clerk middleware requires sign-in for every page except the sign-in and sign-up routes.
- **Signed uploads:** The browser uploads images directly to Supabase Storage with a short-lived signed URL, so the file never passes through the app server.
- **Image URL check:** When a post is created, the app accepts only image URLs from the author's own folder in the storage bucket.
- **Secret keys:** The Supabase service role key and Clerk secret key are read only on the server. They are never prefixed with `NEXT_PUBLIC_`.
- **Input validation:** Zod validates post and comment content on the server, including length limits.

## Known Limitations

- **Repeated notifications:** Each new like creates a notification, so liking and unliking a post several times creates several notifications.
- **Feed cost:** The pull-based feed does more work for users who follow many accounts.
- **No edit or delete:** Users can create posts, but cannot edit or delete them yet.
- **No moderation:** There is no report button or admin review.
- **No real-time updates:** Notifications and feeds refresh on page load, not live.
- **Development auth keys:** The Clerk instance uses development keys, so it shows a development banner.

## Running Locally

### Prerequisites

- Node.js 20 or later
- A Supabase project with a storage bucket named `post-images` (public, 5 MB limit, JPEG/PNG/WebP/GIF)
- A Clerk application

### Setup

```bash
git clone [your-repo-url]
cd social-feed
npm install
```

Create a `.env` file in the `social-feed` folder:

```bash
# Supabase Postgres
DATABASE_URL="postgresql://postgres.[project-ref]:[PASSWORD]@[pooler-host]:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:[PASSWORD]@[direct-host]:5432/postgres"

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
NEXT_PUBLIC_CLERK_SIGN_UP_URL="/sign-up"

# Supabase Storage
NEXT_PUBLIC_SUPABASE_URL="https://[project-ref].supabase.co"
SUPABASE_SERVICE_ROLE_KEY="[your-secret-key]"
```

Apply the database schema and start the app:

```bash
npx prisma migrate dev --name init
npm run dev
```

Open http://localhost:3000.

### Useful Commands

```bash
npm run dev       # start the development server
npm run build     # production build with type and lint checks
npx prisma studio # browse database tables in the browser
```

## Project Structure

```
src/
├── app/
│   ├── actions.ts          # Server Actions: posts, likes, comments, follows, notifications
│   ├── page.tsx            # Home feed
│   ├── people/             # User directory
│   ├── notifications/      # Notification list
│   ├── post/[id]/          # Post detail with comments
│   ├── u/[username]/       # User profile
│   ├── sign-in/            # Clerk sign-in
│   └── sign-up/            # Clerk sign-up
├── components/             # Post card, like button, comment form, header
├── lib/
│   ├── current-user.ts     # Syncs the Clerk user to the database
│   ├── feed.ts             # Feed query and cursor pagination
│   ├── prisma.ts           # Shared Prisma client
│   └── storage.ts          # Signed upload helpers
└── middleware.ts           # Route protection
prisma/
└── schema.prisma           # Database schema
```

## What I Would Build Next

- Edit and delete for posts and comments
- Remove duplicate notifications when a like is undone
- Precomputed timelines for the feed
- Real-time notifications with Supabase Realtime
- Reporting and a basic moderation queue
