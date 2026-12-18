<<<<<<< HEAD
# PhotoBid

<div align="center">

**Turn attention into a competitive digital billboard.**

PhotoBid is a real-time marketplace where creators publish visual work, place bids, and compete for a featured position on the platform.

[Live website](https://photobid.space) · [How it works](https://photobid.space/how-it-works) · [Creator gallery](https://photobid.space/gallery)

![Next.js](https://img.shields.io/badge/Next.js-16.3.4-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19.2.8-149ECA?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwindcss)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb)

</div>

## Why PhotoBid

PhotoBid combines a visual discovery feed with a live bidding marketplace:

- **Creators publish work** and set a starting bid.
- **Top posts earn spotlight placement** in category and daily rankings.
- **Visitors discover creators** and can visit their linked profiles.
- **Community boosts** help a post climb the leaderboard.
- **Daily rankings create urgency** and are archived in a hall of fame.
- **Admins review content**, reports, payments, and platform activity.

## Highlights

### Competitive leaderboard

- Daily ranking for published posts
- Top-three podium and category monopoly views
- Dynamic rank previews and takeover pricing
- Live bidding, boost, and dethronement updates

### Creator publishing

- Guided creator studio
- Client-side image compression
- Direct image uploads through presigned R2 URLs
- General and age-gated content ratings
- Social profile and campaign link collection

### Community and sharing

- Community bid boosts
- Native Web Share support with clipboard fallback
- Shareable rank and flex cards
- Profile visit tracking
- Dethrone, milestone, and category activity tickers

### Platform operations

- Admin dashboard and post moderation
- Report review and content enforcement
- User suspension controls
- Payment history and reconciliation
- PDF receipt generation
- Daily and platform-wide visitor analytics

### Discoverability

- Dynamic post metadata and Open Graph images
- Post, category, and website structured data
- Dynamic sitemap generation
- Crawler-friendly robots rules

## Tech Stack

| Area | Technology |
| --- | --- |
| Application | Next.js 16 App Router, React 19 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| Database | MongoDB with Mongoose |
| Storage | Cloudflare R2 / S3-compatible APIs |
| Payments | Dodo Payments |
| Image handling | Sharp, browser-image-compression |
| Authentication | Cookie sessions, bcrypt, Google OAuth |
| Email | Nodemailer with Brevo SMTP |
| Moderation | Google Cloud Vision and custom moderation rules |
| Receipts | React PDF |

## Project Structure

```text
app/
  api/                 API routes and integrations
  admin/               Admin dashboard
  gallery/             Public post discovery
  post/[id]/           Post detail pages
  profile/             Creator profile and payment history
  payment/             Checkout and payment verification
  how-it-works/        Platform introduction
components/            Reusable interface and feature components
lib/                   Database, auth, storage, payments, and moderation helpers
models/                Mongoose models
public/                Static assets and media
scripts/               Migration and integration test scripts
infra/                 Storage CORS configuration
```

## Local Development

### Requirements

- Node.js 20 or newer
- npm
- MongoDB
- Cloudflare R2 credentials
- Dodo Payments credentials
- Optional Google OAuth and Google Cloud Vision credentials

### Install

```bash
git clone https://github.com/krishkhare049/photobid.git
cd photobid
npm install
```

### Configure environment variables

Create `.env.local` using the supplied template:

```bash
cp .env.example .env.local
```

The available configuration groups are:

**Database and authentication**

```dotenv
MONGODB_URI=mongodb+srv://username:password@cluster.example.mongodb.net/photobid
AUTH_SECRET=replace-with-a-random-secret-of-at-least-32-characters
GOOGLE_CLIENT_ID=replace-with-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=replace-with-google-client-secret
ADMIN_EMAILS=admin@example.com
```

**Cloudflare R2**

```dotenv
R2_ACCESS_KEY_ID=replace-with-an-r2-access-key-id
R2_SECRET_ACCESS_KEY=replace-with-an-r2-secret-access-key
R2_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
R2_BUCKET=photobid
R2_PUBLIC_URL=https://images.example.com
```

`R2_ENDPOINT` must contain the account endpoint only, not a bucket name or path.

**Dodo Payments**

```dotenv
NEXT_PUBLIC_APP_URL=http://localhost:3000
DODO_ENVIRONMENT=test
DODO_API_KEY=replace-with-dodo-api-key
DODO_WEBHOOK_SECRET=replace-with-dodo-webhook-signing-secret
DODO_PRODUCT_ID=replace-with-dodo-product-id
PAYMENTS_SUPPORT_EMAIL=billing@example.com
```

**Transactional email**

```dotenv
BREVO_SMTP_HOST=smtp-relay.brevo.com
BREVO_SMTP_PORT=587
BREVO_SMTP_USER=your-brevo-login-email@example.com
BREVO_SMTP_PASSWORD=replace-with-brevo-smtp-key
MAIL_FROM_EMAIL=noreply@photobid.space
MAIL_FROM_NAME=PhotoBid
```

**Optional Google Vision moderation**

```dotenv
GOOGLE_CLOUD_PROJECT_ID=
GOOGLE_CLOUD_CLIENT_EMAIL=
GOOGLE_CLOUD_PRIVATE_KEY=
```

### Start

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run test:payments` | Run payment integration checks |
| `npm run test:google-auth` | Test Google authentication |
| `npm run test:forgot-password` | Test password reset email flow |
| `npm run migrate:content-moderation` | Run content moderation migration |
| `npm run migrate:google-auth` | Run Google authentication migration |

## External Configuration

### R2 CORS

The repository includes a development CORS reference at [infra/s3-cors.json](./infra/s3-cors.json). For production, add the deployed origin alongside `http://localhost:3000`.

At minimum, direct uploads require:

- Allowed methods: `GET`, `PUT`, `HEAD`
- Allowed origin: your public website origin
- Allowed headers: `*`
- Exposed header: `ETag`

### Dodo webhook

Configure a Dodo webhook endpoint that points to:

```text
https://your-domain/api/webhooks/dodo
```

Use the secret generated by Dodo as `DODO_WEBHOOK_SECRET`. The application includes payment status, receipt, reconciliation, boost, and webhook handling routes under `app/api/payments` and `app/api/webhooks`.

## Moderation and Safety

PhotoBid includes reporting, review, suspension, hide, restore, and reject workflows. Image moderation may use Google Cloud Vision where credentials are configured, while application-level rules provide additional validation and access controls.

Admin routes are restricted through server-side session and administrator email checks. Secrets and credentials must remain in server environment variables and must never be committed to source control.

## Deployment

Before deploying:

1. Use a production MongoDB database.
2. Generate a strong `AUTH_SECRET`.
3. Configure R2 credentials and public CDN access.
4. Use live Dodo credentials and configure the production webhook.
5. Add the production URL to OAuth provider redirect settings.
6. Configure SMTP and verify the sender domain.
7. Set `NEXT_PUBLIC_APP_URL` to the canonical production URL.
8. Run `npm run lint` and `npm run build`.

The Next.js output can be deployed on Vercel or any Node.js 20+ hosting environment that supports server routes, streaming, and the required environment variables.

## Contributing

Contributions are welcome. Before submitting a change:

1. Create a focused branch.
2. Keep changes consistent with the existing App Router structure.
3. Run `npm run lint`.
4. Run `npm run build` when the change affects application behavior.
5. Never include `.env`, API keys, database credentials, or private webhook secrets.

## Links

- [Live website](https://photobid.space)
- [Source repository](https://github.com/krishkhare049/photobid)
- [Terms](https://photobid.space/terms)
- [Privacy policy](https://photobid.space/privacy)
- [Community guidelines](https://photobid.space/community-guidelines)
- [Content policy](https://photobid.space/content-policy)

## License

PhotoBid is not currently distributed under an open-source license. All rights reserved unless explicitly stated otherwise.
=======
# PhotoBid

<div align="center">

**Turn attention into a competitive digital billboard.**

PhotoBid is a real-time marketplace where creators publish visual work, place bids, and compete for a featured position on the platform.

[Live website](https://photobid.space) · [How it works](https://photobid.space/how-it-works) · [Creator gallery](https://photobid.space/gallery)

![Next.js](https://img.shields.io/badge/Next.js-16.3.4-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19.2.8-149ECA?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwindcss)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb)

</div>

## Why PhotoBid

PhotoBid combines a visual discovery feed with a live bidding marketplace:

- **Creators publish work** and set a starting bid.
- **Top posts earn spotlight placement** in category and daily rankings.
- **Visitors discover creators** and can visit their linked profiles.
- **Community boosts** help a post climb the leaderboard.
- **Daily rankings create urgency** and are archived in a hall of fame.
- **Admins review content**, reports, payments, and platform activity.

## Highlights

### Competitive leaderboard

- Daily ranking for published posts
- Top-three podium and category monopoly views
- Dynamic rank previews and takeover pricing
- Live bidding, boost, and dethronement updates

### Creator publishing

- Guided creator studio
- Client-side image compression
- Direct image uploads through presigned R2 URLs
- General and age-gated content ratings
- Social profile and campaign link collection

### Community and sharing

- Community bid boosts
- Native Web Share support with clipboard fallback
- Shareable rank and flex cards
- Profile visit tracking
- Dethrone, milestone, and category activity tickers

### Platform operations

- Admin dashboard and post moderation
- Report review and content enforcement
- User suspension controls
- Payment history and reconciliation
- PDF receipt generation
- Daily and platform-wide visitor analytics

### Discoverability

- Dynamic post metadata and Open Graph images
- Post, category, and website structured data
- Dynamic sitemap generation
- Crawler-friendly robots rules

## Tech Stack

| Area | Technology |
| --- | --- |
| Application | Next.js 16 App Router, React 19 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| Database | MongoDB with Mongoose |
| Storage | Cloudflare R2 / S3-compatible APIs |
| Payments | Dodo Payments |
| Image handling | Sharp, browser-image-compression |
| Authentication | Cookie sessions, bcrypt, Google OAuth |
| Email | Nodemailer with Brevo SMTP |
| Moderation | Google Cloud Vision and custom moderation rules |
| Receipts | React PDF |

## Project Structure

```text
app/
  api/                 API routes and integrations
  admin/               Admin dashboard
  gallery/             Public post discovery
  post/[id]/           Post detail pages
  profile/             Creator profile and payment history
  payment/             Checkout and payment verification
  how-it-works/        Platform introduction
components/            Reusable interface and feature components
lib/                   Database, auth, storage, payments, and moderation helpers
models/                Mongoose models
public/                Static assets and media
scripts/               Migration and integration test scripts
infra/                 Storage CORS configuration
```

## Local Development

### Requirements

- Node.js 20 or newer
- npm
- MongoDB
- Cloudflare R2 credentials
- Dodo Payments credentials
- Optional Google OAuth and Google Cloud Vision credentials

### Install

```bash
git clone https://github.com/krishkhare049/photobid.git
cd photobid
npm install
```

### Configure environment variables

Create `.env.local` using the supplied template:

```bash
cp .env.example .env.local
```

The available configuration groups are:

**Database and authentication**

```dotenv
MONGODB_URI=mongodb+srv://username:password@cluster.example.mongodb.net/photobid
AUTH_SECRET=replace-with-a-random-secret-of-at-least-32-characters
GOOGLE_CLIENT_ID=replace-with-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=replace-with-google-client-secret
ADMIN_EMAILS=admin@example.com
```

**Cloudflare R2**

```dotenv
R2_ACCESS_KEY_ID=replace-with-an-r2-access-key-id
R2_SECRET_ACCESS_KEY=replace-with-an-r2-secret-access-key
R2_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
R2_BUCKET=photobid
R2_PUBLIC_URL=https://images.example.com
```

`R2_ENDPOINT` must contain the account endpoint only, not a bucket name or path.

**Dodo Payments**

```dotenv
NEXT_PUBLIC_APP_URL=http://localhost:3000
DODO_ENVIRONMENT=test
DODO_API_KEY=replace-with-dodo-api-key
DODO_WEBHOOK_SECRET=replace-with-dodo-webhook-signing-secret
DODO_PRODUCT_ID=replace-with-dodo-product-id
PAYMENTS_SUPPORT_EMAIL=billing@example.com
```

**Transactional email**

```dotenv
BREVO_SMTP_HOST=smtp-relay.brevo.com
BREVO_SMTP_PORT=587
BREVO_SMTP_USER=your-brevo-login-email@example.com
BREVO_SMTP_PASSWORD=replace-with-brevo-smtp-key
MAIL_FROM_EMAIL=noreply@photobid.space
MAIL_FROM_NAME=PhotoBid
```

**Optional Google Vision moderation**

```dotenv
GOOGLE_CLOUD_PROJECT_ID=
GOOGLE_CLOUD_CLIENT_EMAIL=
GOOGLE_CLOUD_PRIVATE_KEY=
```

### Start

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run test:payments` | Run payment integration checks |
| `npm run test:google-auth` | Test Google authentication |
| `npm run test:forgot-password` | Test password reset email flow |
| `npm run migrate:content-moderation` | Run content moderation migration |
| `npm run migrate:google-auth` | Run Google authentication migration |

## External Configuration

### R2 CORS

The repository includes a development CORS reference at [infra/s3-cors.json](./infra/s3-cors.json). For production, add the deployed origin alongside `http://localhost:3000`.

At minimum, direct uploads require:

- Allowed methods: `GET`, `PUT`, `HEAD`
- Allowed origin: your public website origin
- Allowed headers: `*`
- Exposed header: `ETag`

### Dodo webhook

Configure a Dodo webhook endpoint that points to:

```text
https://your-domain/api/webhooks/dodo
```

Use the secret generated by Dodo as `DODO_WEBHOOK_SECRET`. The application includes payment status, receipt, reconciliation, boost, and webhook handling routes under `app/api/payments` and `app/api/webhooks`.

## Moderation and Safety

PhotoBid includes reporting, review, suspension, hide, restore, and reject workflows. Image moderation may use Google Cloud Vision where credentials are configured, while application-level rules provide additional validation and access controls.

Admin routes are restricted through server-side session and administrator email checks. Secrets and credentials must remain in server environment variables and must never be committed to source control.

## Deployment

Before deploying:

1. Use a production MongoDB database.
2. Generate a strong `AUTH_SECRET`.
3. Configure R2 credentials and public CDN access.
4. Use live Dodo credentials and configure the production webhook.
5. Add the production URL to OAuth provider redirect settings.
6. Configure SMTP and verify the sender domain.
7. Set `NEXT_PUBLIC_APP_URL` to the canonical production URL.
8. Run `npm run lint` and `npm run build`.

The Next.js output can be deployed on Vercel or any Node.js 20+ hosting environment that supports server routes, streaming, and the required environment variables.

## Contributing

Contributions are welcome. Before submitting a change:

1. Create a focused branch.
2. Keep changes consistent with the existing App Router structure.
3. Run `npm run lint`.
4. Run `npm run build` when the change affects application behavior.
5. Never include `.env`, API keys, database credentials, or private webhook secrets.

## Links

- [Live website](https://photobid.space)
- [Source repository](https://github.com/krishkhare049/photobid)
- [Terms](https://photobid.space/terms)
- [Privacy policy](https://photobid.space/privacy)
- [Community guidelines](https://photobid.space/community-guidelines)
- [Content policy](https://photobid.space/content-policy)

## License

PhotoBid is not currently distributed under an open-source license. All rights reserved unless explicitly stated otherwise.
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
