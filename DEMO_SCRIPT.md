# Demo Script for Video Recording

This script will help you record a comprehensive demo video showing all features of the AI-Powered RFP Management System.

## Setup Before Recording (5 minutes)

1. Ensure both backend and frontend are running
2. Database is seeded with vendors
3. Browser window ready at http://localhost:5173
4. Email client open in another tab
5. Screen recording software ready

## Demo Script (~10 minutes)

### Part 1: Introduction (1 minute)

**Script:**
"Hello! I'm demonstrating an AI-Powered RFP Management System that streamlines the entire procurement workflow. This system uses GPT-4 to parse natural language, automatically process vendor responses, and provide intelligent recommendations."

**Show:**
- The main interface
- Quickly click through tabs to show all sections

---

### Part 2: Creating an RFP with AI (2 minutes)

**Script:**
"First, let's create an RFP using natural language. Instead of filling out complex forms, I can just describe what I need."

**Actions:**
1. Click "Create RFP" tab
2. Click "Use Example" button to populate the text
3. Read the example text aloud briefly:
   - "I need to procure laptops and monitors for our new office..."
   - "Budget is $50,000..."
   - "Need delivery within 30 days..."
4. Click "Create RFP with AI"
5. Wait for AI to process

**Script:**
"The AI has analyzed my natural language input and structured it into a proper RFP with all the key details extracted: title, budget, delivery deadline, item specifications, payment terms, and warranty requirements."

**Show:**
- Point to the created RFP in the list
- Highlight the structured information

---

### Part 3: Managing Vendors (1 minute)

**Script:**
"Next, let's look at our vendor database. These are the suppliers we work with regularly."

**Actions:**
1. Click "Vendors" tab
2. Show the seeded vendors
3. Click "Add Vendor"
4. Quickly fill out a vendor form:
   - Name: "Premium Tech Solutions"
   - Email: your-test-email@gmail.com
   - Contact: "John Doe"
   - Phone: "+1-555-9999"
5. Click "Add Vendor"

**Script:**
"We can easily manage our vendor contacts here. I just added a new vendor that we'll use for testing."

---

### Part 4: Sending RFPs via Email (2 minutes)

**Script:**
"Now let's send the RFP to our vendors. The system will automatically email each selected vendor with a professionally formatted RFP."

**Actions:**
1. Click "Send RFP" tab
2. Select your RFP from the dropdown
3. Show the RFP details that appear
4. Select 2-3 vendors (including your test email)
5. Click "Send to X Vendor(s)"
6. Wait for success message

**Script:**
"The RFP has been sent! Each vendor receives a formatted email with all the requirements. Let me show you what the email looks like."

**Actions:**
7. Switch to email client
8. Show the received RFP email
9. Highlight the structured format:
   - Title and description
   - Budget and deadline
   - Itemized requirements
   - Instructions for responding

---

### Part 5: Vendor Response & AI Parsing (2 minutes)

**Script:**
"Now I'll respond as if I'm a vendor. I'll send a proposal email."

**Actions:**
1. Click "Reply" in the email
2. Type a sample proposal:
   ```
   Thank you for the RFP opportunity.

   Our proposal for your office equipment:
   
   - 20 Dell Latitude laptops (16GB RAM, 512GB SSD): $850 each = $17,000
   - 15 Dell UltraSharp 27" monitors: $320 each = $4,800
   
   Total Price: $21,800
   Delivery: 25 days
   Warranty: 2 years parts and labor
   Payment Terms: Net 30
   
   We look forward to working with you.
   ```
3. Send the email

**Script:**
"Now back in our system, let's check for new vendor responses."

**Actions:**
4. Go back to the application
5. Click "Check for Responses" button
6. Wait for processing
7. Show success message

**Script:**
"The AI has automatically read the email, extracted all the key information - pricing, delivery time, warranty details - and stored it in our system. No manual data entry required!"

---

### Part 6: AI-Powered Proposal Comparison (2 minutes)

**Script:**
"Finally, let's compare the proposals and get AI recommendations on which vendor to choose."

**Actions:**
1. Click "Compare Proposals" tab
2. Select your RFP from the dropdown
3. Show the proposals that appear
4. Click "AI Evaluation & Comparison"
5. Wait for AI processing

**Script:**
"The AI has evaluated all proposals based on multiple criteria: price competitiveness, how well they meet requirements, delivery time, and terms offered."

**Show:**
- The recommendation box highlighting the best vendor
- Point out the reasoning provided
- Show individual proposal cards with:
  - Scores (0-100)
  - Strengths and weaknesses
  - Detailed comparison

**Script:**
"As you can see, the system recommends [Vendor Name] because [read the reasoning]. Each proposal has been scored, and the AI explains the strengths and weaknesses of each option. This gives procurement managers all the information they need to make an informed decision."

---

### Part 7: Code Walkthrough (2 minutes)

**Script:**
"Let me quickly show you how this works under the hood."

**Actions:**
1. Open VS Code
2. Show project structure:
   - `backend/` folder
   - `frontend/` folder

3. Open `backend/src/services/aiService.js`
   - Scroll to `parseRFPFromNaturalLanguage` function
   - Explain: "This uses GPT-4 with structured prompts to parse natural language"
   - Show the JSON schema prompt

4. Open `backend/src/services/emailService.js`
   - Show `sendRFPToVendor` function
   - Show `checkForVendorResponses` function
   - Explain: "We use Nodemailer for sending and IMAP for receiving"

5. Open `backend/src/controllers/proposalController.js`
   - Show the `compareProposals` function
   - Explain: "This orchestrates the AI evaluation of all proposals"

6. Open `frontend/src/components/ProposalComparison.jsx`
   - Scroll through briefly
   - Explain: "React components for the UI, using Axios to call our API"

---

### Part 8: Closing (30 seconds)

**Script:**
"This system demonstrates end-to-end AI integration in a real-world procurement workflow. It saves time by automating data entry, provides intelligent insights for decision-making, and streamlines communication with vendors. The entire source code, documentation, and setup instructions are in the GitHub repository. Thank you!"

---

## Tips for Recording

- **Speak Clearly**: Narrate what you're doing
- **Keep it Moving**: Don't pause too long on any screen
- **Highlight Key Points**: Use mouse to point at important information
- **Show Enthusiasm**: This is cool tech!
- **Prepare Backup**: Have a second proposal email ready in case the first doesn't work
- **Test Everything First**: Do a complete dry run before recording

## If Something Goes Wrong

- **Email doesn't arrive**: Have a pre-recorded email ready to show
- **AI takes too long**: Mention "processing..." and have a backup screenshot
- **Error occurs**: Stay calm, mention "In production we'd handle this with retry logic"

## After Recording

- Upload to Loom, YouTube, or Google Drive
- Ensure link is publicly accessible
- Test the link in an incognito window
- Add link to README.md

---

Good luck with your demo! 🎬
