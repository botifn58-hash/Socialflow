# SocialHub Studio

A German-language Next.js foundation for a secure social publishing application. The repository currently contains the responsive dashboard and a PostgreSQL/Prisma data model. It does **not** claim that an account is connected, a video is uploaded to a provider, or a post is published: those actions must wait for real authentication, storage, and platform OAuth/API approvals.

## Requirements

- Node.js 20+
- PostgreSQL 15+
- Developer applications and approved API scopes for the platforms you intend to use
- A private object-storage bucket for video files

## Local setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL`.
2. Install dependencies: `npm install`.
3. Generate Prisma client and apply the initial schema: `npm run db:generate && npm run db:migrate`.
4. Start the dashboard: `npm run dev`.

The dashboard is an initial UI foundation. OAuth, authenticated account ownership, encrypted token persistence, private object-storage uploads, durable job processing, and provider publication adapters are deliberately not represented as working integrations yet. Do not deploy it as a production publishing service until those are implemented and tested.

## Platform setup (required before implementation can publish)

- **YouTube:** create an OAuth client in Google Cloud Console, enable YouTube Data API v3, configure consent screen and redirect URI, and request only the scopes required by the upload flow. Google may require verification for production scopes. An accepted OAuth flow is not a guarantee that every channel can upload.
- **TikTok:** register a TikTok developer application, enable Login Kit and the relevant Content Posting API products/scopes, and complete any required audit/review. Posting availability and privacy constraints depend on TikTok's current API approval and app status.
- **Snapchat:** use only Snap's currently documented/approved developer products. Do not assume a public consumer-account video-posting endpoint exists. If no approved endpoint is available to this app, the product must show a manual handoff/action-required state rather than claim publication.

Never commit `.env`, provider secrets, user tokens, or public video URLs. Store OAuth tokens encrypted on the server and use private, short-lived storage access only after those systems are implemented.

## Current limitations

This commit provides the dashboard scaffold, basic local video preview and metadata editing, platform selection UI, and initial Prisma models. Form submission explicitly does not save or publish content yet. The Prisma schema is a starting point and needs migrations, ownership-safe API routes, auth/session configuration, token encryption, upload validation/scanning, a persistent scheduler/worker with idempotency, provider adapters, and automated tests before end-to-end publishing is available.
