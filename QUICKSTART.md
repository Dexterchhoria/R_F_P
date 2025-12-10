# Quick Start Guide

## Prerequisites Checklist
- [ ] Node.js 18+ installed
- [ ] PostgreSQL 14+ installed and running
- [ ] OpenAI API key obtained
- [ ] Gmail account with App Password (or other email provider)

## 5-Minute Setup

### 1. Database Setup (2 minutes)
```bash
# Create database
psql -U postgres -c "CREATE DATABASE rfp_management;"
```

### 2. Configure Environment (1 minute)
```bash
# Copy .env.example to .env
copy .env.example .env

# Edit .env with your credentials
notepad .env
```

**Required Settings:**
- `DB_PASSWORD`: Your PostgreSQL password
- `OPENAI_API_KEY`: Your OpenAI API key (starts with sk-)
- `SMTP_USER` & `SMTP_PASSWORD`: Your email credentials
- `IMAP_USER` & `IMAP_PASSWORD`: Same email credentials

### 3. Backend Setup (1 minute)
```bash
cd backend
npm install
npm run db:setup
npm run db:seed
npm run dev
```

### 4. Frontend Setup (1 minute)
```bash
# Open new terminal
cd frontend
npm install
npm run dev
```

### 5. Test the Application
1. Open http://localhost:5173
2. Go to "Create RFP" tab
3. Click "Use Example" button
4. Click "Create RFP with AI"
5. Watch AI structure your RFP!

## Testing Email Flow

### Option 1: Use Your Own Email
1. Add yourself as a vendor with your email
2. Send RFP to yourself
3. Reply to the email with a proposal
4. Click "Check for Responses"

### Option 2: Use Test Vendors
The seed data includes 3 test vendors. Replace their emails with real ones or use email testing services like Mailtrap.

## Common Issues

### Database Connection Error
```bash
# Make sure PostgreSQL is running
# Windows: Check Services app
# Verify credentials in .env match your PostgreSQL setup
```

### Email Not Sending
```bash
# Gmail users: Create App Password
# Go to: https://myaccount.google.com/apppasswords
# Use the generated password in .env, not your regular password
```

### OpenAI API Error
```bash
# Verify your API key is correct
# Check you have credits: https://platform.openai.com/usage
# Ensure GPT-4 access is enabled
```

## Development URLs

- Frontend: http://localhost:5173
- Backend: http://localhost:3001
- Health Check: http://localhost:3001/api/health

## Next Steps

1. Create your first RFP using natural language
2. Add real vendor contacts
3. Send an RFP and test the email flow
4. Record your demo video showing the complete workflow

## Need Help?

Check the main README.md for:
- Detailed API documentation
- Architecture decisions
- Database schema
- Troubleshooting guide
