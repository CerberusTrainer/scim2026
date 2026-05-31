# Standard SCIM 2.0 User Provisioning Server

A standard-compliant lightweight Express server configured specifically for **Okta Integration** with Basic Authentication credentials.

## Application Architecture Features
- Pre-seeded with 10 unisex generic mock users.
- Full support for standard SCIM CRUD endpoints.
- Pre-wired routing mappings for instant Vercel Serverless deployments.

## Setup Instructions

### Local Execution
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start development engine:
   ```bash
   npm run dev
   ```
3. By default, API endpoints are active at `http://localhost:3000/scim/v2/Users`

### Authentication Schema
- **Authorization Type**: Basic Auth
- **Username**: `okta-scim-admin`
- **Password**: `SuperSecretPassword2026!`

### Quick Deployment to GitHub & Vercel
1. Create a public or private repository on GitHub.
2. Push this extracted directory directly up into your master branch.
3. Link your repository inside your Vercel Dashboard and hit **Deploy**.

## Okta Provisioning Integration Steps
1. Navigate to **Applications** > **Applications** > **Browse App Catalog**.
2. Select **SCIM 2.0 Test App (Header Auth)**.
3. Open the **Provisioning** tab, select **Configure API Integration**, and check **Enable API Integration**.
4. Set Base URL to: `https://your-vercel-domain-name.vercel.app/scim/v2`
5. Paste Basic authorization parameters directly inside the API token field: `Basic b2t0YS1zY2ltLWFkbWluOlN1cGVyU2VjcmV0UGFzc3dvcmQyMDI2IQ==`
6. Click **Test API Credentials**, verify success, and toggle the required user write attributes.
