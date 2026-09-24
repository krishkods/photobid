# 📸 PhotoBid (`photobid.space`)

> **The Internet's Attention Marketplace & Competitive Digital Billboard.**  
> Creators, brands, and artists compete for the #1 Billboard spot, drive real traffic to their profiles, and capture high-intent attention.

[![Next.js 16](https://img.shields.io/badge/Next.js-16.3.4_(Turbopack)-black?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38bdf8?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-green?style=flat&logo=mongodb)](https://www.mongodb.com/)
[![Cloudflare R2](https://img.shields.io/badge/Storage-Cloudflare_R2-f38020?style=flat&logo=cloudflare)](https://www.cloudflare.com/products/r2/)
[![Dodo Payments](https://img.shields.io/badge/Payments-Dodo_Payments-6366f1?style=flat)](https://dodopayments.com/)

---

## 🌟 Overview

**PhotoBid** is a competitive image-sharing and attention leaderboard platform. Creators publish their work, set a bid, and battle for ranking positions in real time. The highest bidder captures the **#1 Billboard Spotlight**, where every visitor on the platform sees their handle, artwork, and can directly click through to their profile or website.

### 🌐 Live Production URL
* **Domain**: [photobid.space](https://photobid.space)
* **Author / Builder**: [@krishkods](https://x.com/krishkods)

---

## ⚡ Core Features

### 1. 🏆 Competitive Dynamic Leaderboard
* Real-time algorithmic ranking: Posts are ordered by bid amount and community boosts.
* **Top 3 Podium**: The Crown (#1), Silver Wing (#2), and Bronze Spotlight (#3) receive prime visual prominence with dedicated showcase badges.
* Automatic outbidding & position recalculation upon payment confirmation.

### 2. 🎨 Creator Studio & Upload Pipeline
* **Client-Side Compression**: High-resolution images are compressed client-side before upload to preserve bandwidth and optimize Core Web Vitals.
* **Cloudflare R2 Direct Uploads**: Secure, user-bound presigned URLs that expire after 10 minutes.
* **Instant Rank Calculator**: Provides real-time rank preview as the user types their proposed bid amount.
* **Content Categorization & Rating**: General vs NSFW/18+ age gating with explicit confirmation.

### 3. ⚡ Community Bid Boosting
* Anyone can support their favorite creator or brand by contributing **mini-boosts** to an active post.
* Increments the post's total bid and `boostCount` in real time, helping them climb higher on the billboard.

### 4. 🛡️ Fraud-Proof Unique Profile Visit Tracking
* When visitors click through to a creator’s social profile or link, clicks are counted toward the post’s metrics.
* **Anti-Manipulation Engine**: Deduplicated client-side (`localStorage` token) and server-side (daily salted IP + User-Agent hash stored in `PostProfileVisit`) so users cannot artificially inflate visit counters by spam-clicking.

### 5. 🔗 Native 1-Click Social Sharing
* Integrated **Web Share API** on mobile devices for native sharing directly to Instagram, WhatsApp, X, Telegram, and Messages.
* Seamless clipboard fallback for desktop browsers with instant animated feedback.

### 6. 🧾 Automated PDF Receipt Generation
* Upon successful payment, an itemized digital invoice/receipt is generated with a unique receipt number, payment reference, and amount.
* Available for direct download from the user profile’s **Payment History** tab.

### 7. 👑 Modern Admin Control Panel (`/admin`)
* **Real-Time Platform Analytics**: Total gross revenue, pending review queue count, active posts, and user statistics.
* **Moderation & Review Queue**: 1-click Approve, Reject, Hide, and Restore controls for uploaded artwork.
* **Abuse Reports**: Review reported content with reason codes and user details.
* **Financial Sync & Reconciliation**: Manual sync with Dodo Payments gateway and batch reconciliation.

---

## 🚀 FOMO & Virality Engine

PhotoBid includes 6 high-conversion viral hooks designed to drive bidding wars and FOMO:

1. **🚨 The Dethroned Ticker** (`DethroneTicker.tsx` & `/api/fomo/ticker`)  
   Animated live marquee that pulls real-time MongoDB data to announce #1 dethrones, podium knockouts, community boosts, and category leaders.
2. **⏱️ Daily Midnight Lock & Hall of Fame** (`MidnightCountdown.tsx` & `/api/fomo/hall-of-fame`)  
   Live countdown timer ticking down to 00:00 UTC. Today's Top 3 winners are immortalized into the permanent digital Hall of Fame archive.
3. **📊 Missed Traffic & Attention Calculator** (`AttentionCalculator.tsx`)  
   Interactive ROI widget comparing the cost of PhotoBid billboard spots against traditional Instagram/Google PPC ad spend ($2.50 benchmark CPC), calculating attention multiplier and estimated high-intent fans.
4. **📱 9:16 Flex Card Story Generator** (`FlexCardModal.tsx`)  
   1-click viral Instagram/TikTok story card generator using `html-to-image`, allowing creators to download and brag about their billboard ranking on social media.
5. **👑 Category Monopoly Showcase** (`CategoryMonopolyShowcase.tsx` & `/api/fomo/categories`)  
   Highlights leaders across 8 distinct niches (*Creators, Aesthetics, Gaming, Brands, etc.*) with dynamic "Takeover" entry bids.
6. **🔥 Bidding War Flare** (`BiddingWarFlare.tsx`)  
   Pulsing, animated battle indicator appearing on posts with active community boosts or high competition.

---

## 🔍 SEO & Discoverability

Engineered for search engine ranking, fast crawling, and rich social embeds:

* **Dynamic Metadata & Social Cards**: Dynamic titles, descriptions, canonical URLs, and OpenGraph/Twitter summary cards with post image previews for every individual post (`/post/[id]`).
* **Dynamic Sitemap** (`app/sitemap.ts`): Queries MongoDB to dynamically list all published posts, ordering them by bid priority with 1-hour ISR revalidation.
* **Crawler Protection** (`app/robots.ts`): Protects private application routes (`/admin`, `/api`, `/payment`, `/profile`, `/forgot-password`, `/reset-password`).
* **Structured Data (JSON-LD)**:
  * Homepage: `WebSite`, `Organization`, and `SiteNavigationElement` (for Google Sitelinks).
  * Post Pages: `VisualArtwork` and `BreadcrumbList`.
* **Semantic HTML & Navigation**: Zero broken anchor links, clean heading hierarchies (`h1` $\rightarrow$ `h2` $\rightarrow$ `h3`), and accessible aria labels.

---

## ⚖️ Legal, Privacy & Compliance

* **Strict No-Refund Policy**: Section 9 of the [Terms of Service](https://photobid.space/terms) clearly states that all bids, boosts, and placements are immediate digital services fulfilled upon payment confirmation and are strictly final and non-refundable.
* **Dynamic Bidding Acknowledgment**: Explicit contractual terms affirming that being outbid or displaced on the leaderboard is a normal platform mechanic and does not qualify for a refund or chargeback.
* **PCI-DSS Compliance**: Handled entirely through Dodo Payments. PhotoBid never stores, transmits, or sees raw credit card numbers or CVVs.
* **Content Guidelines & Moderation**: Zero tolerance for illegal, non-consensual, or prohibited material.

---

## 🛠️ Tech Stack & Architecture

| Layer | Technology |
|---|---|
| **Framework** | [Next.js 16.3.4](https://nextjs.org/) (App Router, Turbopack) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) (Strict mode) |
| **Database** | [MongoDB Atlas](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/) |
| **Object Storage** | [Cloudflare R2](https://www.cloudflare.com/products/r2/) (S3-compatible, zero egress fees) |
| **Payments** | [Dodo Payments](https://dodopayments.com/) (Webhooks, Hosted Checkout, Receipts) |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) with Dark/Light theme support |
| **Transactional Email** | [Brevo SMTP](https://www.brevo.com/) (Password reset & account emails) |
| **Icons & Media** | [Lucide React](https://lucide.dev/), `html-to-image` |

---

## 📦 Getting Started

### 1. Prerequisites
* **Node.js** 20.x or higher
* **npm**, **pnpm**, or **yarn**
* **MongoDB** cluster (local or Atlas)
* **Cloudflare R2** bucket & API credentials
* **Dodo Payments** merchant account

### 2. Installation
```bash
git clone https://github.com/krishkhare049/photobid.git
cd photobid
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Fill in the required environment variables:
```ini
# Database
MONGODB_URI="mongodb+srv://<user>:<password>@cluster.mongodb.net/photobid?retryWrites=true&w=majority"
AUTH_SECRET="your-at-least-32-char-random-auth-secret"

# Cloudflare R2 Storage
R2_ACCESS_KEY_ID="your-r2-access-key-id"
R2_SECRET_ACCESS_KEY="your-r2-secret-access-key"
R2_ENDPOINT="https://<account-id>.r2.cloudflarestorage.com"
R2_BUCKET="photobid"
R2_PUBLIC_URL="https://cdn.photobid.space"

# Administration
ADMIN_EMAILS="admin@photobid.space"

# Application URL
NEXT_PUBLIC_APP_URL="https://photobid.space"

# Dodo Payments
DODO_ENVIRONMENT="live" # or "test"
DODO_API_KEY="your-dodo-api-key"
DODO_WEBHOOK_SECRET="your-dodo-webhook-signing-secret"
DODO_PRODUCT_ID="your-dodo-product-id"
PAYMENTS_SUPPORT_EMAIL="space.photobid@gmail.com"

# Brevo SMTP (Password Resets)
BREVO_SMTP_HOST="smtp-relay.brevo.com"
BREVO_SMTP_PORT=587
BREVO_SMTP_USER="your-email@photobid.space"
BREVO_SMTP_PASSWORD="your-brevo-smtp-key"
MAIL_FROM_EMAIL="noreply@photobid.space"
MAIL_FROM_NAME="PhotoBid"
```

### 4. Running the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Production Build
Verify that the project compiles with zero TypeScript errors or warnings:
```bash
npm run build
npm run start
```

---

## 🔌 Payment Webhook Setup (Dodo Payments)

1. Log in to your [Dodo Payments Dashboard](https://app.dodopayments.com/).
2. Navigate to **Developers $\rightarrow$ Webhooks $\rightarrow$ Add Webhook Endpoint**.
3. Set the Webhook URL:
   ```
   https://photobid.space/api/webhooks/dodo
   ```
4. Subscribe to the following events:
   * `payment.succeeded`
   * `payment.failed`
   * `payment.processing`
   * `payment.cancelled`
   * `refund.succeeded`
   * `dispute.opened`
5. Copy the generated **Webhook Signing Secret** into your `DODO_WEBHOOK_SECRET` environment variable.

---

## 🗄️ Cloudflare R2 CORS Configuration

To allow direct browser uploads to your R2 bucket, configure CORS on the bucket in Cloudflare:

```json
[
  {
    "AllowedOrigins": [
      "https://photobid.space",
      "http://localhost:3000"
    ],
    "AllowedMethods": [
      "GET",
      "PUT",
      "HEAD"
    ],
    "AllowedHeaders": [
      "*"
    ],
    "ExposeHeaders": [
      "ETag"
    ],
    "MaxAgeSeconds": 3600
  }
]
```

---

## 📄 License & Credits

* Built by **[@krishkods](https://x.com/krishkods)** (GitHub: [@krishkhare049](https://github.com/krishkhare049)).
* Questions or concerns? Contact [`space.photobid@gmail.com`](mailto:space.photobid@gmail.com).
* © 2026 Photobid.space. All rights reserved.
