# Photobid

Photobid is a three-day ranked image gallery. Users create an account, upload an image, and publish a post ordered by its bid. Posts become unavailable after three days; R2 lifecycle cleanup removes images separately.

## Backend setup

Copy `.env.example` to `.env.local`, then set a real MongoDB connection string and an `AUTH_SECRET` of at least 32 random characters. Do not commit `.env.local`.

The API includes signup, login, logout, current-user lookup, active-post listing, short-lived signed R2 upload URLs, verified and scanned post publishing, abuse reports, and administrator moderation endpoints. Sessions use signed HTTP-only cookies; upload intents are user-bound and expire after 10 minutes.

Configure R2 CORS and its three-day lifecycle rule in Cloudflare. The R2 API token needs object read/write access so the server can create presigned uploads and verify them with `HeadObject`. Set `R2_PUBLIC_URL` to the public custom domain serving `uploads/*`. Content moderation is handled through the manual review queue and report system.

## Dodo Payments (post publication)

Publishing a post requires a successful one-time payment through [Dodo Payments](https://dodopayments.com). The flow is:

1. User uploads an image and starts checkout via `POST /api/payments/create-checkout`.
2. Dodo hosts secure checkout; metadata links the charge to the internal `Payment` and `Post` records.
3. Dodo sends signed webhooks to `POST /api/webhooks/dodo`; the server verifies the signature, re-fetches the payment from Dodo, and only then marks the post `published`.
4. The return URL (`/payment/verification`) polls payment status and syncs with Dodo if webhooks are delayed.
5. Paid payments generate a PDF receipt on the profile **Payment history** section.

Set these in `.env.local` (see `.env.example`):

- `NEXT_PUBLIC_APP_URL` — public origin of this app (no trailing slash).
- `DODO_ENVIRONMENT` — `test` or `live`.
- `DODO_API_KEY`, `DODO_WEBHOOK_SECRET`, `DODO_PRODUCT_ID`.
- `PAYMENTS_SUPPORT_EMAIL` — billing contact for users (refunds, duplicate charges).

In the Dodo dashboard, register a webhook pointing to:

`https://your-domain.com/api/webhooks/dodo`

Subscribe to payment lifecycle events (succeeded, failed, cancelled, processing, refunds, disputes).

Run periodic cleanup (expire abandoned checkouts, retry receipts, orphan uploads) by calling `POST /api/admin/payments/reconcile` as an admin (e.g. cron).

Verify with:

```bash
npm run build
```

## Next.js reference

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.



