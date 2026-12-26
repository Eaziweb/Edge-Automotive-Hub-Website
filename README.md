# Edge Automotive Hub

Marketing site, online booking, quote/emergency requests and a staff admin dashboard for an
automotive workshop. Built with Next.js 16 (App Router), Better Auth and MongoDB.

- Public site: `/`
- Customer accounts: `/account/login`, `/account/register`
- Staff dashboard: `/admin/login`
- Team & access (superadmin only): `/admin/superadmin`

---

## 1. Quick start (local)


Requirements: Node.js 20+ and `pnpm` (the repo pins `pnpm@12.3.4`; `corepack enable` works).

```bash
pnpm install
cp .env.example .env.local   # then fill in the values you want (see section 3)
pnpm dev
```

Open http://localhost:3000.

Notes:

- If `MONGODB_URI` is blank (or points at localhost), `pnpm dev` starts its own local MongoDB
  and keeps the data in `.data/mongo`. You do not need Atlas to run locally.
- If `BETTER_AUTH_SECRET` is blank, a dev secret is generated once in `.data/dev-secret`.
- On the first request the app seeds sample services, vehicles, reviews, FAQs and site settings.
- With no superadmin env vars set, local dev seeds a default superadmin:
  - Email: `owner@edgeautomotivehub.com`
  - Password: `Edge-Dev-Password-2026`
  - This fallback only exists when `NODE_ENV !== production`. Always set `SUPERADMIN_*` in production.

Other scripts:

| Command | What it does |
| --- | --- |
| `pnpm dev` | Local MongoDB (if needed) + Next.js dev server |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `node scripts/make-icons.mjs` | Regenerate PWA icons |
| `node scripts/optimize-images.mjs` | Optimise bundled site images |

---

## 2. Environment variables

Copy `.env.example` to `.env.local` for local development. On Vercel, add the same keys under
**Settings → Environment Variables** (or the **Vars** tab in v0) for Production, Preview and Development.

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Production: yes | MongoDB connection string (Atlas or self-hosted). Blank = local dev MongoDB. |
| `MONGODB_DB` | No | Database name. Defaults to the name in the URI, else `edge_automotive`. |
| `BETTER_AUTH_SECRET` | Production: yes | Session signing secret. Generate with `openssl rand -base64 32`. |
| `BETTER_AUTH_URL` | Recommended | Public base URL, e.g. `https://yourdomain.com`. Falls back to the Vercel deployment URLs. |
| `BETTER_AUTH_TRUSTED_ORIGINS` | No | Extra allowed origins, comma-separated (e.g. a custom preview domain). |
| `SUPERADMIN_NAME` | Recommended | Display name of the seeded superadmin. Defaults to `Workshop Owner`. |
| `SUPERADMIN_EMAIL` | Production: yes | Email of the seeded superadmin (see section 4). |
| `SUPERADMIN_PASSWORD` | Production: yes | Password for the seeded superadmin. At least 10 characters. |
| `RESEND_API_KEY` | For email | Resend API key (see section 5). |
| `EMAIL_FROM` | For email | Sender address, on a domain verified in Resend. |
| `ADMIN_EMAIL` | Recommended | Inbox that receives new bookings, quotes, messages and emergency requests. |
| `CLOUDINARY_CLOUD_NAME` | For uploads | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | For uploads | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | For uploads | Cloudinary API secret. |
| `CRON_SECRET` | Production: yes | Secret Vercel Cron sends as `Authorization: Bearer <CRON_SECRET>`. |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical URL used in the sitemap and links inside emails. |

Nothing here is secret in the sense of being hard-coded into the app — never commit real values.
`.env*` is gitignored; `.env.example` is the checked-in template.

---

## 3. Database (MongoDB)

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user, then under **Network Access** allow your host (and `0.0.0.0/0` if Vercel
   needs a dynamic IP — Atlas's Vercel integration or restricting to Vercel egress IPs is tighter).
3. Copy the connection string into `MONGODB_URI`, including a database name, e.g.
   `mongodb+srv://user:pass@cluster.mongodb.net/edge_automotive`.
4. Start the app. Collections and indexes are created automatically on first use, along with the
   seeded sample content.

Seeded content (services, vehicles, reviews, FAQs, settings) is only sample data — everything is
editable in the dashboard under **Site content**, **Services**, **Vehicles**, etc.

---

## 4. Accounts: superadmin, admins and customers

There are three roles in the `user` collection: `customer`, `admin`, `superadmin`.

### Superadmin (the owner)

- Full access to every admin module.
- The **only** role that can open **Team & access** (`/admin/superadmin`) and create, edit,
  deactivate or delete staff accounts, reset staff passwords and change permissions.
- The first superadmin is created automatically the first time the app talks to a database that has
  **no active superadmin**:
  - It reads `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD` and `SUPERADMIN_NAME`.
  - If an account with `SUPERADMIN_EMAIL` already exists (e.g. someone registered as a customer),
    that account is promoted to superadmin and its password is left unchanged.
  - If those variables are missing in production, no superadmin is created and the server logs a
    warning — set both and restart/redeploy.
- In local development only, the fallback is `owner@edgeautomotivehub.com` / `Edge-Dev-Password-2026`.

Steps to get your first superadmin in production:

1. Set `SUPERADMIN_NAME`, `SUPERADMIN_EMAIL` (an email you control) and `SUPERADMIN_PASSWORD`
   (10+ characters, not the example value) in Vercel → Environment Variables.
2. Deploy and open `https://yourdomain.com/admin/login`.
3. Sign in with those credentials.
4. Recommended: sign in, open **Team & access**, create a personal superadmin for yourself, then
   sign in as that one and deactivate or delete the seed account. To change a password, edit the
   member in **Team & access** and enter a new one.

The seed routine only runs when there are zero active superadmins, so changing `SUPERADMIN_*` later
does not overwrite or create anything while a superadmin exists.

### Admins (staff)

- Created **only** by a superadmin, from **Team & access → Add member** (`/admin/superadmin`).
- Fields: name, email, password (10+ characters), role (`admin` or `superadmin`), active toggle, and
  the module permissions they get.
- Available modules: Appointments, Services, Vehicles, Quote requests, Roadside requests, Reviews,
  FAQs, Messages, Newsletter (subscribers, campaigns, sign-up section), Site content.
- An admin without a module permission cannot see that page, and every server action re-checks the
  permission, so permissions are enforced on the server — not just hidden in the UI.
- Sign in at `/admin/login`. Deactivated accounts (`active = false`) cannot sign in.
- Safeguards: a superadmin cannot deactivate or demote themselves, and the last active superadmin
  cannot be removed.

### Customers

- Self-register at `/account/register` or book/quote as a guest.
- Customer accounts are always forced to `role: customer` on sign-up and can use `/account`
  (vehicles, notifications) but can never access `/admin`.

---

## 5. Email with Resend

The app sends email through [Resend](https://resend.com) using its HTTP API.

What uses email:

- New booking / quote / emergency / contact / subscriber notifications to `ADMIN_EMAIL`.
- Booking confirmations and status updates to customers.
- Daily appointment reminder emails sent by the cron job.
- Newsletter campaigns composed in **Newsletter → Campaigns**.

What you need:

1. **Resend account** — sign up at [resend.com](https://resend.com).
2. **A sending domain** — add `yourdomain.com` under **Domains**, then add the DNS records Resend
   shows (SPF/DKIM, and DMARC if you want). Wait until the domain status is **Verified**.
3. **API key** — **API Keys → Create API Key** (sending permission is enough), copy it into
   `RESEND_API_KEY`.
4. **`EMAIL_FROM`** — must be an address on that verified domain, formatted as
   `Edge Automotive Hub <bookings@yourdomain.com>` (or just `bookings@yourdomain.com`).
5. **`ADMIN_EMAIL`** — where site notifications are delivered. This can be any inbox you read, on
   your domain or Gmail; it does not have to be a Resend address. If unset, the app falls back to
   the workshop email in **Site content**.

Which email address to use?

- `RESEND_API_KEY`: belongs to your Resend account (the account's login email is only used for
  Resend login/billing — it is not in the env file).
- `EMAIL_FROM`: must be on a **verified domain** in Resend. Using a Gmail/other unverified address
  will be rejected by Resend.
- Testing without a domain: set `EMAIL_FROM=onboarding@resend.dev`. Resend's test sender only
  delivers to the email address that owns the Resend account, which makes it useful for checking
  the flow before DNS is ready — not for real customer mail.

Without `RESEND_API_KEY` + `EMAIL_FROM` the app still runs normally; emails are simply skipped and
campaign sending reports "email is not configured".

---

## 6. Image uploads (Cloudinary, optional)

Admins can upload images from the dashboard (services, vehicles, site content, reviews, logo, hero).
Uploads go to Cloudinary.

1. Create a free account at [cloudinary.com](https://cloudinary.com).
2. From the dashboard copy **Cloud name**, **API Key** and **API Secret** into
   `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
3. Uploaded images are stored under `edge-automotive-hub/<section>` and served from
   `res.cloudinary.com` (already allowed in `next.config.mjs`).

If Cloudinary is not configured, uploads are disabled but admins can still paste an image URL.

---

## 7. Cron: reminder emails

`vercel.json` schedules `GET /api/cron/reminders` daily at 08:00 UTC. It sends the next-day
appointment reminders (one per booking, marked so it is not sent twice) and a summary to the admin
inbox.

- Set `CRON_SECRET` in production. Vercel Cron automatically adds
  `Authorization: Bearer <CRON_SECRET>` to its requests, and the route rejects anything else.
- If `CRON_SECRET` is unset the route is open; do not leave it unset on a public deployment.
- The job needs `RESEND_API_KEY` and `EMAIL_FROM` to actually deliver mail.

---

## 8. Deploying to Vercel

1. Push the repo to GitHub and import it in Vercel (or use Publish in v0).
2. Add all required environment variables for Production (and Preview if you use preview deploys):
   `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `SUPERADMIN_NAME`, `SUPERADMIN_EMAIL`,
   `SUPERADMIN_PASSWORD`, `ADMIN_EMAIL`, `RESEND_API_KEY`, `EMAIL_FROM`, `CRON_SECRET`,
   `NEXT_PUBLIC_SITE_URL`, plus the Cloudinary keys if you want uploads.
3. Deploy, then open `/admin/login` and sign in with the superadmin credentials.
4. Work through **Site content** to replace the placeholder phone, address, hours, socials and
   brand details, and replace the seeded services, vehicles, reviews and FAQs with real ones.
5. Add your sending domain in Resend and verify DNS before relying on customer email.

Checklist: `BETTER_AUTH_URL` and `NEXT_PUBLIC_SITE_URL` should be your real HTTPS domain; cookies
are `secure` in production, so the site must be served over HTTPS (Vercel does this by default).

---

## 9. Project map

```
app/(site)/            Public pages (home, services, vehicles, book, quote, emergency, account…)
app/admin/(dash)/      Dashboard modules (appointments, services, content, newsletter, superadmin…)
app/admin/login/       Staff sign in
app/api/               Route handlers (auth, bookings, quotes, uploads, cron, newsletter…)
app/api/cron/reminders Daily reminder job
components/site/       Public UI components
components/admin/      Dashboard UI and managers
lib/auth.ts            Better Auth config (email + password, roles, session hooks)
lib/db.ts              MongoDB connection, indexes, seeding and superadmin bootstrap
lib/email.ts           Resend sender
lib/session.ts         Server-side session and permission guards
lib/admin-modules.ts   Admin modules and permission keys
scripts/dev.mjs        Dev runner (local MongoDB + Next.js)
vercel.json            Cron schedule
```

Security model in one line: every admin page calls `requireUser(module)` / `requireSuperadmin()`,
and every dashboard server action re-checks the session, role and module permission before
touching the database.
