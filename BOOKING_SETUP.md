# Merdz direct booking system — activation

## What is already built

- Availability check for one apartment
- Atomic nightly locks that prevent two confirmed bookings for the same dates
- Exact server-side price calculation
- Guest details and booking reference
- PayPal checkout adapter
- NLB hosted-payment adapter
- Test/demo payments for both providers
- Admin dashboard at `/admin.html`
- Manual date blocking, price/rule changes, cancellation and CSV export
- Optional confirmation emails through Resend

## Important before going live

The included test mode is active when payment credentials are missing. It creates clearly marked `PAID_DEMO` reservations and is for testing only.

### 1. Deploy through GitHub to Netlify

Keep all files in this folder in the repository. Netlify reads `netlify.toml`, installs `@netlify/blobs`, deploys the Functions and provisions the booking data store automatically.

A plain drag-and-drop of only `index.html` is not sufficient because the system includes server functions and an npm dependency.

### 2. Add environment variables

In Netlify open **Project configuration → Environment variables** and copy the required values from `.env.example`.

Set at minimum:

- `ADMIN_PASSWORD`
- `ADMIN_JWT_SECRET`
- `BOOKING_DEMO_MODE=false` before accepting real guests

The temporary admin password while demo mode is active and no password is configured is:

`merdz-demo-admin`

Change it before sharing the website publicly.

### 3. Activate PayPal

Create a PayPal Business/Developer app and add:

- `PAYPAL_ENV=sandbox` for testing, then `live`
- `PAYPAL_CLIENT_ID`
- `PAYPAL_CLIENT_SECRET`

The website creates and captures PayPal Orders on the server. Never put the client secret in `index.html`.

### 4. Activate NLB Banka

The merchant/property owner must sign an NLB e-commerce agreement. NLB or its processor will provide the merchant ID, terminal ID, gateway URL, test account and the exact field/signature specification.

Add the credentials from `.env.example`. The adapter is configurable because NLB's public product page does not publish the merchant integration field names or signing formula. Match these variables to the document supplied by the bank:

- `NLB_FIELD_MAP_JSON`
- `NLB_SIGNATURE_TEMPLATE`
- `NLB_CALLBACK_SIGNATURE_TEMPLATE`
- `NLB_SUCCESS_STATUSES`
- currency, amount format and FX rate if the merchant account settles in MKD

Do not enable `NLB_MODE=live` until a successful NLB test transaction and callback have been verified.

### 5. Pricing

The initial placeholder price is **€80 per night + €20 cleaning fee** because no final price was supplied. Change it from `/admin.html` before publishing.
