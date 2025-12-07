# AI-Powered RFP Management System

A full-stack web application that streamlines the Request for Proposal (RFP) procurement process using AI to automate RFP creation, vendor response parsing, and proposal comparison.

## 🎯 Overview

This system helps procurement managers:
1. **Create RFPs** from natural language descriptions using AI
2. **Manage vendors** and send RFPs via email
3. **Receive and parse** vendor responses automatically with AI
4. **Compare proposals** and get AI-powered recommendations

---

## 🛠️ Tech Stack

### Backend
- **Framework**: NestJS (Node.js with TypeScript)
- **Database**: PostgreSQL via Supabase (free tier)
- **ORM**: TypeORM
- **AI**: Google Gemini API (free tier)
- **Email**: Gmail + Nodemailer

### Frontend
- **Framework**: React with Vite
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Styling**: Custom CSS with modern design system

---

## 📋 Prerequisites

- **Node.js**: v18 or higher
- **npm**: v8 or higher
- **Supabase Account** (free): For PostgreSQL database
- **Google AI Studio Account** (free): For Gemini API key
- **Gmail Account**: For sending emails

---

## 🚀 Setup Instructions

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd rfp-management
```

### 2. Set Up Supabase PostgreSQL Database

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Go to **Settings** → **Database**
4. Copy the **Connection String** (it looks like: `postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres`)
5. Note down the host, password, and database details

**No credit card required!**

### 3. Set Up Google Gemini API

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Sign in with your Google account
3. Click "Get API Key"
4. Create a new API key (free tier included)
5. Copy the API key

**Free tier includes generous limits!**

### 4. Set Up Gmail for Sending Emails

1. Use your Gmail account or create a new one
2. Enable 2-factor authentication on your Google account
3. Generate an App Password:
   - Go to Google Account → Security → 2-Step Verification → App passwords
   - Create a new app password for "Mail"
   - Copy the 16-character password

### 5. Configure Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

Edit `.env` with your actual credentials:

```env
# From Supabase
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT].supabase.co:5432/postgres
DB_HOST=db.[YOUR-PROJECT].supabase.co
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_supabase_password
DB_NAME=postgres

# From Google AI Studio
GEMINI_API_KEY=your_gemini_api_key_here

# Your Gmail credentials
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your.email@gmail.com
EMAIL_PASSWORD=your_16_char_app_password
EMAIL_FROM=your.email@gmail.com

# Server
PORT=3000
NODE_ENV=development
```

### 6. Configure Frontend

```bash
cd ../frontend

# Install dependencies
npm install
```

The frontend is configured to connect to `http://localhost:3000` by default.

---

## ▶️ Running the Application

### Start Backend Server

```bash
cd backend
npm run start:dev
```

Backend will run on: **http://localhost:3000**

The database schema will be created automatically on first run (TypeORM synchronize is enabled).

### Start Frontend Server

```bash
cd frontend
npm run dev
```

Frontend will run on: **http://localhost:5173**

### Access the Application

Open your browser and navigate to: **http://localhost:5173**

---

## 🔄 Complete Workflow Demo

### Step 1: Create RFP with Natural Language

1. Click "Create RFP" in the navigation
2. Enter a description like:
   ```
   I need to procure laptops and monitors for our new office. 
   Budget is $50,000 total. Need delivery within 30 days. 
   We need 20 laptops with 16GB RAM and 15 monitors 27-inch. 
   Payment terms should be net 30, and we need at least 1 year warranty.
   ```
3. Click "Generate RFP with AI"
4. AI will structure it into a professional RFP with title, budget, requirements, etc.
5. Save the RFP

### Step 2: Add Vendors

1. Go to "Vendors" page
2. Click "Add Vendor"
3. Add at least 2-3 vendors with real email addresses
4. Save vendors

### Step 3: Send RFP to Vendors

1. Go back to Dashboard, click on your RFP
2. Select vendors to receive the RFP
3. Click "Send RFP to Vendors"
4. Emails will be sent via Gmail to selected vendors

### Step 4: Receive Vendor Responses

**For Demo**: Since this is a free setup, we use a manual paste interface:

1. Check the vendor email inbox for the RFP
2. Have the vendor reply with a proposal (or create a mock response)
3. Copy the vendor's email response text
4. Go to "Proposals" page for that RFP
5. Click "Paste Vendor Response"
6. Select the vendor and paste their email
7. Click "Parse with AI"
8. AI will extract pricing, terms, timeline, etc. and score the proposal

### Step 5: Compare Proposals

1. After adding 2+ proposals, the AI Recommendation section appears
2. AI compares all proposals and provides:
   - Recommended vendor
   - Comparison summary
   - Pros and cons
   - Alternative options
3. Each proposal shows:
   - AI Score (0-100)
   - Pricing breakdown
   - AI analysis
   - Terms and conditions

---

## 📚 API Documentation

### RFP Endpoints

#### Create RFP (with AI parsing)
```
POST /api/rfps
Body: { naturalLanguageDescription: string }
Response: RFP object with structured data
```

#### Get All RFPs
```
GET /api/rfps
Response: Array of RFP objects
```

#### Get Single RFP
```
GET /api/rfps/:id
Response: RFP object with selected vendors and proposals
```

#### Send RFP to Vendors
```
POST /api/rfps/:id/send
Body: { vendorIds: string[] }
Response: { message, sent: string[], failed: string[] }
```

### Vendor Endpoints

#### Create Vendor
```
POST /api/vendors
Body: { name, email, contactPerson?, phone? }
Response: Vendor object
```

#### Get All Vendors
```
GET /api/vendors
Response: Array of vendor objects
```

#### Delete Vendor
```
DELETE /api/vendors/:id
Response: Success message
```

### Proposal Endpoints

#### Parse Vendor Email (with AI)
```
POST /api/proposals/parse
Body: { emailBody: string, rfpId: string, vendorId: string }
Response: Proposal object with parsed data and AI score
```

#### Get Proposals for RFP
```
GET /api/proposals/rfp/:rfpId
Response: Array of proposals ordered by AI score
```

#### Compare Proposals (with AI)
```
GET /api/proposals/rfp/:rfpId/compare
Response: { proposals, comparison: { recommendation, comparisonSummary, pros, cons } }
```

---

## 🎨 Design Decisions

### Backend Architecture

- **NestJS Modules**: Used feature-based modular architecture (RFP, Vendor, Proposal, AI, Email modules)
- **TypeORM Entities**: Defined relational data models with proper foreign keys and cascading
- **AI Service**: Centralized AI logic with Google Gemini for consistent prompting
- **Email Templates**: Professional HTML emails with gradient styling

### AI Integration

1. **RFP Creation**: Prompt engineering to extract structure from natural language
2. **Vendor Parsing**: Context-aware parsing using RFP requirements
3. **Proposal Scoring**: Multi-criteria scoring (price, compliance, timeline, terms)
4. **Comparison**: Chain-of-thought reasoning for recommendations

### Frontend Design

- **Dark Mode**: Modern gradient-based dark theme with glassmorphism
- **Responsive**: Grid layouts adapt to screen sizes
- **Animations**: Smooth transitions and hover effects
- **UX**: Clear workflows with visual feedback (loading states, success messages)

---

## 🧪 Testing the AI Features

### Test RFP Creation

Try different natural language inputs:
- Simple: "Need 10 laptops, $15,000 budget"
- Complex: "Looking for cloud hosting services, 99.9% uptime, $5000/month budget, 3-month contract"

### Test Vendor Response Parsing

Mock vendor response example:
```
Thank you for your RFP. We can provide:
- 20 Dell Latitude laptops at $800 each = $16,000
- 15 Samsung 27" monitors at $300 each = $4,500
Total: $20,500

Delivery: 21 days from order confirmation
Payment Terms: Net 30
Warranty: 2 years parts and labor

We look forward to working with you.
```

---

## 🔒 Assumptions & Limitations

### Assumptions

1. **Email Receiving**: For the demo, vendors paste responses manually (simpler than IMAP polling)
2. **Single User**: No authentication (suitable for assessment/demo)
3. **Database Sync**: TypeORM synchronize is enabled for easy setup (should use migrations in production)
4. **Free Tiers**: All services use free tiers suitable for demos and assessment

### Known Limitations

1. **Email**: No real-time webhook for receiving vendor emails (manual paste instead)
2. **File Attachments**: Doesn't parse PDF/Excel attachments (text-only)
3. **Scalability**: Free tier databases have storage limits
4. **Error Handling**: Basic error handling (production would need comprehensive logging)

### Future Enhancements

- Real webhook integration for automated email receiving
- PDF/Excel parsing for vendor attachments
- User authentication and multi-tenant support
- Advanced analytics and reporting
- Email tracking (opens, clicks)
- RFP templates and versioning
- Approval workflows

---

## 🤖 AI Tools Usage

### Tools Used During Development

1. **Cursor AI**: For boilerplate code generation and TypeScript typing
2. **GitHub Copilot**: For auto-completion and repetitive patterns
3. **ChatGPT**: For prompt engineering examples and AI service design


## 📝 Environment Variables Summary

| Variable | Required | Description | Where to Get |
|----------|----------|-------------|--------------|
| DATABASE_URL | Yes | PostgreSQL connection string | Supabase Dashboard |
| GEMINI_API_KEY | Yes | Google AI API key | Google AI Studio |
| EMAIL_USER | Yes | Gmail address | Your Gmail |
| EMAIL_PASSWORD | Yes | Gmail app password | Google Account Security |
| PORT | No | Backend port (default: 3000) | -  |

---



## 🏁 Quick Start (TL;DR)

```bash
# 1. Set up accounts (all free, no credit card)
- Supabase → Get PostgreSQL connection string
- Google AI Studio → Get Gemini API key
- Gmail → Generate app password

# 2. Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run start:dev

# 3. Frontend (in new terminal)
cd frontend
npm install
npm run dev

# 4. Open http://localhost:5173
```

---

## 📧 Support

For questions or issues during setup, check:
1. `.env.example` for correct variable names
2. Console logs for detailed error messages
3. Supabase dashboard for database connection status
4. Google AI Studio for API usage limits

---

**Built with ❤️ using 100% free services for assessment purposes**
