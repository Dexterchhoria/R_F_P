import Groq from 'groq-sdk';
import dotenv from 'dotenv';

dotenv.config();

// Using Groq - Free and fast LLM API
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

/**
 * Parse natural language input into a structured RFP
 */
export const parseRFPFromNaturalLanguage = async (naturalLanguageInput) => {
  try {
    const prompt = `You are an AI assistant helping to parse procurement requests into structured RFP data.

User input: "${naturalLanguageInput}"

Extract and structure the following information from the input:
1. Title: A brief, clear title for the RFP
2. Description: A comprehensive description of what's being procured
3. Budget: Total budget amount (extract number only, no currency symbols)
4. Delivery deadline: Parse any dates or timeframes mentioned
5. Items: List of items being procured with quantities and specifications
6. Payment terms: Any payment terms mentioned (e.g., "net 30")
7. Warranty requirements: Any warranty or guarantee requirements
8. Other requirements: Any other relevant requirements or conditions

Return a JSON object with the following structure:
{
  "title": "string",
  "description": "string",
  "budget": number or null,
  "deliveryDeadline": "YYYY-MM-DD" or null,
  "items": [
    {
      "name": "string",
      "quantity": number,
      "specifications": "string"
    }
  ],
  "paymentTerms": "string" or null,
  "warrantyRequirements": "string" or null,
  "otherRequirements": ["string"] or []
}

If any information is not provided, use null or empty array. Be precise with numbers and dates.`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile', // Current Groq model
      messages: [
        { role: 'system', content: 'You are a procurement expert who extracts structured data from natural language. Always respond with valid JSON only.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    });

    const result = JSON.parse(completion.choices[0].message.content);
    return result;
  } catch (error) {
    console.error('Error parsing RFP with AI:', error);
    throw new Error('Failed to parse RFP from natural language');
  }
};

/**
 * Parse vendor response email into structured proposal data
 */
export const parseVendorResponse = async (emailBody, rfpData) => {
  try {
    const prompt = `You are an AI assistant helping to parse vendor proposal responses for RFPs.

Original RFP details:
${JSON.stringify(rfpData, null, 2)}

Vendor's response email:
"${emailBody}"

Extract and structure the following information from the vendor's response:
1. Pricing: Total price and breakdown per item if available
2. Delivery time: When they can deliver
3. Terms and conditions: Any specific terms mentioned
4. Item details: Specifications and pricing for each item
5. Warranty offered: What warranty they're providing
6. Payment terms: Their payment terms
7. Additional notes: Any other relevant information

Return a JSON object with the following structure:
{
  "totalPrice": number or null,
  "itemPricing": [
    {
      "itemName": "string",
      "quantity": number,
      "unitPrice": number,
      "totalPrice": number,
      "specifications": "string"
    }
  ],
  "deliveryTime": "string",
  "warrantyOffered": "string" or null,
  "paymentTerms": "string" or null,
  "termsAndConditions": "string" or null,
  "additionalNotes": "string" or null,
  "meetsRequirements": boolean (assess if response addresses RFP requirements)
}`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile', // Current Groq model
      messages: [
        { role: 'system', content: 'You are a procurement expert who extracts structured proposal data from vendor emails. Always respond with valid JSON only.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    });

    const result = JSON.parse(completion.choices[0].message.content);
    return result;
  } catch (error) {
    console.error('Error parsing vendor response with AI:', error);
    throw new Error('Failed to parse vendor response');
  }
};

/**
 * Compare and evaluate multiple proposals for an RFP
 */
export const evaluateProposals = async (rfpData, proposals) => {
  try {
    const prompt = `You are a procurement expert evaluating vendor proposals for an RFP.

RFP Requirements:
${JSON.stringify(rfpData, null, 2)}

Vendor Proposals:
${JSON.stringify(proposals, null, 2)}

Evaluate each proposal and provide:
1. A score out of 100 for each proposal based on:
   - Price competitiveness (30%)
   - Meeting requirements (30%)
   - Delivery time (20%)
   - Terms and warranty (20%)
2. A brief summary for each proposal highlighting strengths and weaknesses
3. An overall recommendation on which vendor to choose and why

Return a JSON object with the following structure:
{
  "evaluations": [
    {
      "vendorId": "string",
      "vendorName": "string",
      "score": number (0-100),
      "summary": "string",
      "strengths": ["string"],
      "weaknesses": ["string"],
      "priceAnalysis": "string",
      "requirementsMatch": "string"
    }
  ],
  "recommendation": {
    "recommendedVendorId": "string",
    "recommendedVendorName": "string",
    "reasoning": "string",
    "alternativeOptions": "string"
  },
  "overallAnalysis": "string"
}`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile', // Current Groq model
      messages: [
        { role: 'system', content: 'You are a procurement expert who evaluates and compares vendor proposals objectively. Always respond with valid JSON only.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.4,
      response_format: { type: 'json_object' }
    });

    const result = JSON.parse(completion.choices[0].message.content);
    return result;
  } catch (error) {
    console.error('Error evaluating proposals with AI:', error);
    throw new Error('Failed to evaluate proposals');
  }
};

/**
 * Generate a summary for a single proposal
 */
export const generateProposalSummary = async (proposalData, rfpData) => {
  try {
    const prompt = `Provide a concise 2-3 sentence summary of this vendor proposal in relation to the RFP requirements.

RFP: ${JSON.stringify(rfpData, null, 2)}
Proposal: ${JSON.stringify(proposalData, null, 2)}

Focus on: price, how well it meets requirements, delivery time, and any notable terms.`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile', // Current Groq model
      messages: [
        { role: 'system', content: 'You are a procurement expert providing concise proposal summaries.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.5,
      max_tokens: 200
    });

    return completion.choices[0].message.content.trim();
  } catch (error) {
    console.error('Error generating proposal summary:', error);
    return 'Summary generation failed';
  }
};

export default {
  parseRFPFromNaturalLanguage,
  parseVendorResponse,
  evaluateProposals,
  generateProposalSummary
};
