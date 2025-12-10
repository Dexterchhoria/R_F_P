# AI-Powered RFP Management System

A full-stack web application that streamlines the procurement RFP (Request for Proposal) process using AI. The system helps procurement managers create RFPs from natural language, manage vendors, send RFPs via email, automatically parse vendor responses, and get AI-powered recommendations for vendor selection.

## 🎥 Demo Video

[Link to demo video will be added here]

## 🌟 Features

- **Natural Language RFP Creation**: Describe procurement needs in plain English, and AI structures them into proper RFPs
- **Vendor Management**: Maintain a database of vendors with contact information
- **Automated Email Sending**: Send RFPs to selected vendors via email
- **Smart Response Parsing**: Automatically receive and parse vendor email responses using AI
- **AI-Powered Comparison**: Get intelligent evaluation and recommendations on which vendor to choose
- **End-to-End Workflow**: Complete procurement cycle from RFP creation to vendor selection

## 🏗️ Tech Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Axios** - HTTP client
- **CSS3** - Custom styling

### Backend
- **Node.js & Express** - Server framework
- **PostgreSQL** - Relational database
- **OpenAI GPT-4** - AI model for parsing and evaluation
- **Nodemailer** - Email sending (SMTP)
- **IMAP** - Email receiving
- **Mailparser** - Email content parsing

### Key Libraries
- `pg` - PostgreSQL client
- `dotenv` - Environment configuration
- `cors` - CORS middleware
- `openai` - OpenAI API client
- `uuid` - Unique ID generation

## 📋 Prerequisites

Before running this application, ensure you have:

- **Node.js** (v18 or higher)
- **PostgreSQL** (v14 or higher)
- **OpenAI API Key** (GPT-4 access recommended)
- **Email Account** with SMTP/IMAP access (Gmail recommended)
  - For Gmail: Enable 2-factor authentication and create an App Password

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd RFP
```

### 2. Database Setup

Create a PostgreSQL database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE rfp_management;

# Exit psql
\q
```

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file from example
copy ..\.env.example .env

# Edit .env with your configuration
notepad .env
```

Configure your `.env` file with:
- Database credentials
- OpenAI API key
- Email SMTP/IMAP settings

**For Gmail:**
1. Enable 2-factor authentication
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Use the App Password in your `.env` file

### 4. Initialize Database Schema

```bash
npm run db:setup
```

This creates all necessary tables (rfps, vendors, proposals, rfp_vendors).

### 5. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install
```

### 6. Start the Application

Open two terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

Backend runs on `http://localhost:3001`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Frontend runs on `http://localhost:5173`

### 7. Access the Application

Open your browser and navigate to: `http://localhost:5173`

## 📧 Email Configuration Guide

### Gmail Setup (Recommended)

1. Go to Google Account settings
2. Security → 2-Step Verification (enable it)
3. Security → App Passwords
4. Generate a new app password for "Mail"
5. Use this password in your `.env` file

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

IMAP_HOST=imap.gmail.com
IMAP_PORT=993
IMAP_USER=your-email@gmail.com
IMAP_PASSWORD=your-app-password
```

### Other Email Providers

- **Outlook**: `smtp-mail.outlook.com` (Port 587), `outlook.office365.com` (Port 993)
- **Yahoo**: `smtp.mail.yahoo.com` (Port 587), `imap.mail.yahoo.com` (Port 993)

## 📖 API Documentation

### RFP Endpoints

#### Create RFP
```http
POST /api/rfps
Content-Type: application/json

{
  "naturalLanguageInput": "I need to procure laptops and monitors..."
}

Response:
{
  "success": true,
  "rfp": {
    "id": "uuid",
    "title": "Office Equipment Procurement",
    "description": "...",
    "budget": 50000,
    "structured_data": {...}
  }
}
```

#### Get All RFPs
```http
GET /api/rfps

Response:
{
  "success": true,
  "rfps": [...]
}
```

#### Get RFP by ID
```http
GET /api/rfps/:id

Response:
{
  "success": true,
  "rfp": {...}
}
```

### Vendor Endpoints

#### Create Vendor
```http
POST /api/vendors
Content-Type: application/json

{
  "name": "Acme Corp",
  "email": "vendor@acme.com",
  "contactPerson": "John Doe",
  "phone": "+1234567890",
  "address": "123 Business St",
  "notes": "Preferred vendor"
}

Response:
{
  "success": true,
  "vendor": {...}
}
```

#### Get All Vendors
```http
GET /api/vendors

Response:
{
  "success": true,
  "vendors": [...]
}
```

### Proposal Endpoints

#### Send RFP to Vendors
```http
POST /api/proposals/send
Content-Type: application/json

{
  "rfpId": "uuid",
  "vendorIds": ["uuid1", "uuid2"]
}

Response:
{
  "success": true,
  "results": [
    {
      "vendorId": "uuid",
      "vendorName": "Acme Corp",
      "success": true,
      "sentAt": "2025-01-01T00:00:00.000Z"
    }
  ]
}
```

#### Check for Vendor Responses
```http
POST /api/proposals/check-responses

Response:
{
  "success": true,
  "message": "Processed 2 new responses",
  "responses": [...]
}
```

#### Get Proposals for RFP
```http
GET /api/proposals/rfp/:rfpId

Response:
{
  "success": true,
  "proposals": [
    {
      "id": "uuid",
      "vendor_name": "Acme Corp",
      "total_price": 45000,
      "delivery_time": "30 days",
      "ai_score": 85,
      "ai_summary": "..."
    }
  ]
}
```

#### Compare Proposals (AI Evaluation)
```http
GET /api/proposals/rfp/:rfpId/compare

Response:
{
  "success": true,
  "evaluation": {
    "evaluations": [
      {
        "vendorId": "uuid",
        "vendorName": "Acme Corp",
        "score": 85,
        "summary": "...",
        "strengths": ["..."],
        "weaknesses": ["..."]
      }
    ],
    "recommendation": {
      "recommendedVendorId": "uuid",
      "recommendedVendorName": "Acme Corp",
      "reasoning": "..."
    }
  }
}
```

## 🎯 Usage Workflow

### 1. Create an RFP
- Navigate to "Create RFP" tab
- Enter procurement requirements in natural language
- Example: "I need to procure laptops and monitors for our new office. Budget is $50,000 total. Need delivery within 30 days..."
- Click "Create RFP with AI"
- AI structures your input into a formal RFP

### 2. Manage Vendors
- Go to "Vendors" tab
- Add vendors with their contact information
- Store vendor details for future RFPs

### 3. Send RFP to Vendors
- Navigate to "Send RFP" tab
- Select the RFP you want to send
- Choose which vendors should receive it
- Click "Send" - emails are automatically sent

### 4. Receive & Parse Responses
- Vendors reply to the RFP email with their proposals
- Click "Check for Responses" to fetch new emails
- AI automatically parses vendor responses and extracts:
  - Pricing details
  - Delivery timelines
  - Terms and conditions
  - Warranty information

### 5. Compare & Evaluate
- Go to "Compare Proposals" tab
- Select an RFP with received proposals
- Click "AI Evaluation & Comparison"
- View AI-powered analysis including:
  - Scores for each vendor (0-100)
  - Strengths and weaknesses
  - Price analysis
  - Recommended vendor with reasoning

## 🧠 AI Integration

### AI Use Cases in This System

1. **RFP Creation (GPT-4)**
   - Parses natural language input
   - Extracts structured data (budget, items, deadlines)
   - Generates formal RFP title and description

2. **Vendor Response Parsing (GPT-4)**
   - Reads email content (text/HTML)
   - Extracts pricing, delivery, terms
   - Assesses completeness of response

3. **Proposal Evaluation (GPT-4)**
   - Compares multiple proposals
   - Scores based on price, requirements match, delivery, terms
   - Provides reasoning and recommendations
   - Identifies strengths and weaknesses

### AI Prompting Strategy

The system uses:
- **Structured prompts** with clear instructions
- **JSON mode** for reliable data extraction
- **Temperature settings** (0.3-0.4) for consistency
- **Context injection** (RFP details + vendor response)
- **Scoring criteria** (price 30%, requirements 30%, delivery 20%, terms 20%)

## 🗄️ Database Schema

### Tables

**rfps**
- `id` (UUID, PK)
- `title` (VARCHAR)
- `description` (TEXT)
- `raw_input` (TEXT) - Original natural language input
- `budget` (DECIMAL)
- `delivery_deadline` (DATE)
- `payment_terms` (VARCHAR)
- `warranty_requirements` (TEXT)
- `structured_data` (JSONB) - AI-parsed structured data
- `status` (VARCHAR) - draft, sent, active, completed
- `created_at`, `updated_at` (TIMESTAMP)

**vendors**
- `id` (UUID, PK)
- `name` (VARCHAR)
- `email` (VARCHAR, UNIQUE)
- `contact_person` (VARCHAR)
- `phone` (VARCHAR)
- `address` (TEXT)
- `notes` (TEXT)
- `created_at` (TIMESTAMP)

**proposals**
- `id` (UUID, PK)
- `rfp_id` (UUID, FK)
- `vendor_id` (UUID, FK)
- `raw_response` (TEXT) - Original email content
- `parsed_data` (JSONB) - AI-parsed proposal data
- `total_price` (DECIMAL)
- `delivery_time` (VARCHAR)
- `terms` (TEXT)
- `ai_score` (DECIMAL)
- `ai_summary` (TEXT)
- `received_at` (TIMESTAMP)
- `status` (VARCHAR)

**rfp_vendors** (Junction table)
- `id` (UUID, PK)
- `rfp_id` (UUID, FK)
- `vendor_id` (UUID, FK)
- `sent_at` (TIMESTAMP)
- `email_sent` (BOOLEAN)

## 🎨 Design Decisions & Assumptions

### Architecture Decisions

1. **Monolithic Structure**: Single backend server with REST API
   - Simpler deployment and development
   - Suitable for single-user system

2. **PostgreSQL Choice**
   - JSONB support for flexible structured data storage
   - ACID compliance for data integrity
   - Good performance for this scale

3. **Direct Email Integration**
   - Using SMTP/IMAP instead of third-party APIs
   - Cost-effective and full control
   - Works with any email provider

4. **AI Model Selection**
   - GPT-4 Turbo for superior parsing accuracy
   - JSON mode for reliable structured output
   - Balance between cost and quality

### Key Assumptions

1. **Single User System**
   - No authentication/authorization needed
   - One procurement manager per instance
   - Simplified data model

2. **Email Workflow**
   - Vendors respond via email reply (not a portal)
   - One proposal per vendor per RFP
   - Responses are in email body (not just attachments)

3. **RFP Matching**
   - Latest sent RFP to vendor is matched with incoming email
   - Email subject or recent activity determines RFP association

4. **Scoring System**
   - AI scores are 0-100
   - Weighted criteria: Price (30%), Requirements (30%), Delivery (20%), Terms (20%)
   - Scores are recalculated during comparison for accuracy

5. **Data Persistence**
   - Raw inputs always stored (natural language, email content)
   - AI-parsed data stored separately for reference
   - Enables re-processing if AI improves

### Limitations & Trade-offs

1. **Email Checking**: Manual trigger (not real-time webhook)
2. **Attachment Parsing**: Basic support (primarily text-based)
3. **No User Auth**: Single-user system
4. **No Real-time Updates**: Polling-based, not WebSocket
5. **AI Costs**: GPT-4 usage incurs API costs per request

## 🤖 AI Tools Used During Development

### Tools & Purpose

1. **GitHub Copilot**
   - Autocomplete for boilerplate code (React components, API routes)
   - SQL query generation
   - CSS styling suggestions
   - Reduced development time by ~40%

2. **ChatGPT / Claude**
   - Designing AI prompts for RFP parsing
   - Structuring the database schema
   - Email template HTML generation
   - Debugging IMAP connection issues
   - API endpoint design patterns

3. **Notable Approaches**
   - Used AI to generate example RFP natural language inputs
   - Asked AI for best practices in email parsing with Node.js
   - Consulted AI on OpenAI JSON mode usage patterns
   - Got help structuring the proposal comparison algorithm

### What I Learned

- **AI excels at boilerplate** but needs human oversight for business logic
- **Prompt engineering is critical** - iteratively refined prompts for better parsing
- **Email integration complexities** - IMAP has quirks that required manual debugging
- **Testing AI outputs** - Always validate AI-parsed data in real scenarios
- **Code generation limits** - AI-generated code often needs refactoring for maintainability

## 🔮 Future Enhancements

If I had more time, I would add:

1. **Real-time Email Processing**: Webhook-based instead of polling
2. **Attachment Parsing**: Better PDF/Excel parsing for proposals
3. **Multi-tenant Support**: Authentication and multiple users
4. **RFP Templates**: Pre-defined templates for common procurement types
5. **Analytics Dashboard**: Historical trends, vendor performance metrics
6. **Negotiation Tracking**: Back-and-forth conversation with vendors
7. **Contract Generation**: Auto-generate contracts from accepted proposals
8. **Mobile App**: React Native mobile interface
9. **Advanced AI**: Fine-tuned models for domain-specific parsing
10. **Integration APIs**: Connect with ERP/accounting systems

## 🐛 Known Issues

- IMAP connection may timeout with some email providers (retry mechanism needed)
- Large email attachments not fully processed
- Email checking is manual (button click) rather than automatic
- No pagination for large lists (vendors, RFPs, proposals)

## 📝 Environment Variables Reference

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=rfp_management
DB_USER=postgres
DB_PASSWORD=your_password

# OpenAI
OPENAI_API_KEY=sk-...

# Email Sending (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password

# Email Receiving (IMAP)
IMAP_HOST=imap.gmail.com
IMAP_PORT=993
IMAP_USER=your_email@gmail.com
IMAP_PASSWORD=your_app_password

# Server
PORT=3001
FRONTEND_URL=http://localhost:5173
```

## 🧪 Testing the System

### Quick Test Flow

1. **Create a test vendor** with your own email address
2. **Create an RFP** using the example text provided
3. **Send RFP** to your test vendor
4. **Check your email** and reply with a proposal
5. **Check for responses** in the app
6. **View comparison** to see AI evaluation

### Example Vendor Response Email

```
Subject: Re: RFP: Office Equipment Procurement

Thank you for the RFP opportunity.

Our proposal:
- 20 Dell Latitude laptops with 16GB RAM: $800 each = $16,000
- 15 Dell 27-inch monitors: $300 each = $4,500
Total: $20,500

Delivery: 21 days
Warranty: 2 years
Payment Terms: Net 30
```

## 📄 License

This project is provided as-is for evaluation purposes.

## 👤 Author

[Your Name]

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- Node.js and Express community
- React and Vite teams
- PostgreSQL documentation

---

**Note**: This is a demonstration project for an SDE assignment. Not intended for production use without additional security hardening, testing, and enterprise features.
