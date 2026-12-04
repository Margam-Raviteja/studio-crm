# LensPod — Wedding Photography Studio CRM & Client Portal (AWS Edition)

An all-in-one wedding photography and videography studio management SaaS platform modeled after **RevePod**, built for **AWS S3 + CloudFront + Serverless Lambda** hosting instead of Vercel.

---

## ✨ What's Included

1. **High-Converting Marketing Landing Page (`/`)**
   - Interactive 3-Perspective Hero Switcher (*What studio owners see*, *What your clients see*, *What your team sees*)
   - *Today vs. With LensPod* comparison
   - *One wedding, enquiry to profit* 3-stage interactive product tour
   - *Messages you'll never type again* — 9 live WhatsApp & Email automation triggers
   - Pricing toggle (Monthly / Annual with ~35% savings in INR: Free ₹0, Plus ₹6,999/yr, Max ₹11,999/yr, Custom Enterprise)
   - Interactive competitor comparison matrix (*Sheets + WhatsApp*, *Generic CRM*, *Overseas studio tools*)

2. **Full-Stack Studio CRM Workspace (`/#/app/overview`)**
   - **Studio Command Center**: Booked revenue, collected payments, pending receivables, crew expenses, net profit per wedding, and live WhatsApp automation feed.
   - **Enquiries & Quote Builder (`/#/app/leads`)**: Capture leads, build itemized multi-event wedding quotes with revision history, and convert leads to active wedding projects in 1 click.
   - **Wedding Projects & Pipeline (`/#/app/projects`)**: Manage wedding functions (Haldi, Mehendi, Sangeet, Muhurtham, Reception), assign crew with automatic WhatsApp call sheets, track post-production deliverables, and record 30/50/20 payment splits.
   - **Crew & Post-Production (`/#/app/crew`)**: Toggle between **Studio Owner View** and **Role-Based Freelancer View** (where freelancers see only their assigned events and call sheets, never package prices).
   - **Finances & GST Tax Invoices (`/#/app/finances`)**: Per-wedding profitability margin tracker + printable **GST Tax Invoices (SAC 998386, 18% CGST/SGST)**.
   - **WhatsApp Automations (`/#/app/automations`)**: Toggle 9 wedding triggers and test-dispatch live WhatsApp messages.

3. **Branded Couple Client Portal (`/#/portal/proj-201`)**
   - **WhatsApp OTP Contract Signing**: Couples verify and sign their wedding agreement digitally using a 4-digit WhatsApp OTP (`4829`).
   - **Event Schedule Confirmation**: 15-day pre-wedding confirmation of event timings, venues, and guest counts.
   - **Deliverables & Galleries**: Direct links to edited photo galleries, teaser reels, and 4K feature films.
   - **Payments & GST Invoices**: Instant UPI payment recording and downloadable GST Tax Invoices.

4. **Public Lead Capture Form (`/#/enquiry`)**
   - Shareable form for couples that feeds directly into the Studio CRM Leads Inbox and triggers automatic WhatsApp acknowledgments.

---

## 🚀 Local Development

```bash
cd ~/studio-crm
npm run dev:full
```
- **Frontend App**: http://localhost:5173
- **REST API Server**: http://localhost:4000/api/health

---

## ☁️ Deploying to AWS (S3 + CloudFront CDN)

No Vercel required and no global CLI installation needed—deployment uses the official AWS SDK v3 (`aws/deploy.mjs`) and CloudFormation (`aws/cloudformation-s3-cloudfront.yaml`).

```bash
cd ~/studio-crm

export AWS_ACCESS_KEY_ID="YOUR_AWS_ACCESS_KEY_ID"
export AWS_SECRET_ACCESS_KEY="YOUR_AWS_SECRET_ACCESS_KEY"
export AWS_REGION="ap-south-1" # Mumbai (or us-east-1, etc.)

npm run deploy:aws
```

### What `npm run deploy:aws` provisions automatically:
1. Builds the optimized production bundle into `dist/`
2. Provisions `aws/cloudformation-s3-cloudfront.yaml`:
   - Private S3 Bucket (`AES256` encrypted, all public access blocked)
   - CloudFront Origin Access Control (OAC)
   - Global CloudFront CDN Distribution with HTTPS redirect, Brotli compression, and SPA routing (`403`/`404` → `/index.html`)
3. Uploads all assets with optimal `Cache-Control` headers
4. Invalidates the CloudFront edge cache and outputs your live `https://dxxxxxx.cloudfront.net` URL.
