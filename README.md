# Physics Academy — Setup & Configuration Guide

## 🚀 Quick Start

Physics Academy is built as a complete HTML/CSS/JavaScript website that runs directly in any modern browser.

### Opening the Website

Simply open `index.html` in your browser:
- Double-click `index.html`, or
- Drag it into your browser window, or  
- Right-click → Open with → Your browser

---

## 📁 Project Structure

```
physics academy antigravity/
├── index.html              # Homepage
├── online-exam.html        # Online examination system
├── pdf-books.html          # PDF library
├── test-series.html        # Test series platform
├── mock-test.html          # Mock tests
├── lectures.html           # Lecture series
├── previous-years.html     # Previous year questions
├── practice-books.html     # Practice books
├── exam-csir.html          # CSIR NET Physics page
├── exam-tifr.html          # TIFR Physics page
├── exam-jest.html          # JEST Physics page
├── exam-gate.html          # GATE Physics page
├── exam-iitjam.html        # IIT JAM Physics page
├── exam-barc.html          # BARC Physics page
├── exam-cuet.html          # CUET PG Physics page
├── exam-set.html           # SET Physics page
├── login.html              # Login page
├── register.html           # Registration page
├── dashboard.html          # Student dashboard
├── admin.html              # Admin dashboard
├── about.html              # About us
├── contact.html            # Contact page
├── pricing.html            # Pricing & subscriptions
├── css/
│   └── styles.css          # Complete stylesheet
├── js/
│   └── app.js              # JavaScript application
├── sitemap.xml             # SEO sitemap
├── robots.txt              # SEO robots file
├── .env.example            # Environment variables template
├── database-schema.sql     # Supabase/PostgreSQL schema
└── README.md               # This file
```

---

## 🎨 Technology Stack

| Technology | Purpose |
|------------|---------|
| HTML5 | Structure & markup |
| CSS3 + Custom Properties | Styling, glassmorphism, gradients |
| Vanilla JavaScript (ES6+) | Interactivity, animations |
| KaTeX (CDN) | Mathematical equation rendering |
| Lucide Icons (CDN) | UI icons |
| Google Fonts (CDN) | Poppins, Inter, Plus Jakarta Sans |

**For full backend integration:**
| Technology | Purpose |
|------------|---------|
| Supabase | Database, Authentication, Storage |
| PostgreSQL | Relational database |
| Razorpay | Payment processing (INR) |

---

## ⚙️ Configuration

### Admin Dashboard Login
Navigate to `admin.html`. In demo mode:
1. Go to `login.html`
2. Set localStorage: `pa-user = {"role":"admin","email":"admin@example.com","name":"Admin"}`
3. Navigate to `admin.html`

### Setting Up Supabase (for production)
1. Create a Supabase project at https://supabase.com
2. Copy `database-schema.sql` and run it in Supabase SQL Editor
3. Copy `.env.example` to `.env` and add your credentials
4. Update `js/app.js` with your Supabase URL and anon key

### Setting Up Razorpay (for payments)
1. Create account at https://razorpay.com
2. Get your Key ID and Key Secret from Dashboard
3. Add to `.env` file
4. **Never expose RAZORPAY_KEY_SECRET on the client side** — use a backend API

### Universal Lifetime Purchase Recovery System
All existing and future paid products (Physics Quizzes, Mock Tests, Test Series, Online Examinations, and competitive exams) share one centralized recovery component and backend endpoint:
- **Frontend modal & store:** `js/purchase-store.js` (`PurchaseStore.openRestorePurchaseModal(...)`)
- **Backend endpoint:** `api/restore-purchase.js` (reusing `api/_lib/purchase-auth.js`, keeping total Vercel Serverless Functions at **9 / 12**)
- **Recovery fields (strict):** Only **Razorpay Payment ID or Order ID** and **Registered Email Address or Mobile Number used during payment**. Never require a Registration ID as a customer-facing recovery field.
- **Verification:** Live Razorpay check for captured status, INR currency, refund status, verified original amount (including legacy pricing), constant-time email/mobile ownership match, rate limiting (`HTTP 429`), and strict product binding (never unlocking unrelated products).
- **Manual fallback:** Older payments lacking metadata return `HTTP 422` (`manualReviewRequired: true`) and direct students to `contact.html`.
- See `AGENTS.md` for mandatory engineering rules on adding future paid products.

### Configuring Social Media & Contact Details
Update the footer links in `index.html` and other pages, or manage via admin dashboard.

---

## 📐 SEO Configuration

- Update `sitemap.xml` with your actual domain
- Update `robots.txt` with your domain
- Add meta descriptions to each exam page
- Configure Open Graph images

---

## 🔐 Security Notes

1. The current demo uses `localStorage` for authentication simulation
2. For production, integrate Supabase Auth or another secure backend
3. All exam scores should be validated server-side (see `database-schema.sql`)
4. Enable Supabase Row Level Security (RLS) policies as defined in schema
5. Never expose service role keys on the client side

---

## 📚 Content Guidelines

- **Previous Year Questions**: Only use verified, publicly available official papers
- **Examination Information**: Always link to official sources; dates/patterns change
- **No Fabricated Data**: Do not add fake student counts, testimonials, or success rates
- Clearly label all demonstration content

---

## 🌐 Deployment

### Static Hosting Options
- **Netlify**: Drag and drop the project folder
- **Vercel**: Connect to GitHub repository
- **GitHub Pages**: Push to gh-pages branch
- **Cloudflare Pages**: Connect repository

### For Full-Stack Deployment
Use a Node.js server (Express/Next.js) with Supabase backend:
```bash
npm install next react react-dom @supabase/supabase-js @supabase/auth-helpers-nextjs
```

---

## 📞 Support

Configure contact details via admin dashboard once deployed.

---

© 2027 Physics Academy. All Rights Reserved.
