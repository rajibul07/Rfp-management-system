import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class AiService {
    private genAI: GoogleGenerativeAI;
    private model;

    constructor(private configService: ConfigService) {
        const apiKey = this.configService.get<string>('gemini.apiKey');
        if (!apiKey) {
            console.error('GEMINI_API_KEY is not defined in environment variables');
            throw new Error('GEMINI_API_KEY is not defined');
        }
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
    }

    /**
     * Parse natural language RFP description into structured data
     */
    async parseNaturalLanguageRFP(description: string): Promise<any> {
        const prompt = `You are an AI assistant helping to structure procurement RFP (Request for Proposal) data.

Given the following natural language description from a procurement manager, extract and structure the information into a JSON format.

Description: "${description}"

Please extract and return ONLY a valid JSON object with the following structure:
{
  "title": "Brief title for the RFP",
  "description": "Detailed description",
  "budget": <number or null>,
  "deliveryTimeline": "Timeline as a string",
  "requirements": {
    "items": [
      {"item": "item name", "quantity": number, "specifications": "details"}
    ],
    "paymentTerms": "payment terms if mentioned",
    "warranty": "warranty requirements if mentioned",
    "technicalSpecs": {}
  }
}

Return ONLY the JSON, no additional text or markdown formatting.`;

        try {
            const result = await this.model.generateContent(prompt);
            const response = result.response.text();

            // Clean up markdown code blocks if present
            let cleanedResponse = response.trim();
            if (cleanedResponse.startsWith('```json')) {
                cleanedResponse = cleanedResponse.substring(7);
            }
            if (cleanedResponse.startsWith('```')) {
                cleanedResponse = cleanedResponse.substring(3);
            }
            if (cleanedResponse.endsWith('```')) {
                cleanedResponse = cleanedResponse.substring(0, cleanedResponse.length - 3);
            }

            return JSON.parse(cleanedResponse.trim());
        } catch (error) {
            console.error('Error parsing natural language RFP:', error);
            throw new Error('Failed to parse RFP description');
        }
    }

    /**
     * Parse vendor email response into structured proposal data
     */
    async parseVendorResponse(emailBody: string, rfpContext: any): Promise<any> {
        const prompt = `You are an AI assistant helping to extract structured data from vendor proposal emails.

The original RFP was for: ${rfpContext.title}
RFP Requirements: ${JSON.stringify(rfpContext.requirements)}

Vendor Email Response:
"${emailBody}"

Extract the following information from the vendor's response and return ONLY a valid JSON object:
{
  "pricing": {
    "totalPrice": <number or null>,
    "breakdown": [{"item": "name", "unitPrice": number, "quantity": number}],
    "currency": "USD"
  },
  "deliveryTimeline": "proposed timeline",
  "paymentTerms": "payment terms offered",
  "warranty": "warranty information",
  "technicalCompliance": "how they meet technical requirements",
  "additionalNotes": "any other important information"
}

Return ONLY the JSON, no additional text or markdown formatting.`;

        try {
            const result = await this.model.generateContent(prompt);
            const response = result.response.text();

            // Clean up markdown code blocks
            let cleanedResponse = response.trim();
            if (cleanedResponse.startsWith('```json')) {
                cleanedResponse = cleanedResponse.substring(7);
            }
            if (cleanedResponse.startsWith('```')) {
                cleanedResponse = cleanedResponse.substring(3);
            }
            if (cleanedResponse.endsWith('```')) {
                cleanedResponse = cleanedResponse.substring(0, cleanedResponse.length - 3);
            }

            return JSON.parse(cleanedResponse.trim());
        } catch (error) {
            console.error('Error parsing vendor response:', error);
            // Log full error details if available
            if (error.response) {
                console.error('Gemini API Error Response:', JSON.stringify(error.response, null, 2));
            }

            if (error.message && error.message.includes('Quota exceeded')) {
                throw new HttpException('AI Quota exceeded. Please try again later.', HttpStatus.TOO_MANY_REQUESTS);
            }

            throw error; // Rethrow original error to see details in main log
        }
    }

    /**
     * Score a proposal based on RFP requirements
     */
    async scoreProposal(proposal: any, rfp: any): Promise<{ score: number; analysis: string }> {
        const prompt = `You are an AI assistant evaluating vendor proposals for an RFP.

RFP Details:
- Title: ${rfp.title}
- Budget: ${rfp.budget}
- Requirements: ${JSON.stringify(rfp.requirements)}

Proposal Details:
${JSON.stringify(proposal.parsedData)}

Evaluate this proposal and provide:
1. A score from 0-100 based on:
   - Price competitiveness (30%)
   - Requirement compliance (40%)
   - Delivery timeline feasibility (15%)
   - Payment terms favorability (10%)
   - Overall value (5%)

2. A brief analysis (2-3 sentences) explaining the score

Return ONLY a valid JSON object:
{
  "score": <number 0-100>,
  "analysis": "Brief explanation"
}

Return ONLY the JSON, no additional text.`;

        try {
            const result = await this.model.generateContent(prompt);
            const response = result.response.text();

            let cleanedResponse = response.trim();
            if (cleanedResponse.startsWith('```json')) {
                cleanedResponse = cleanedResponse.substring(7);
            }
            if (cleanedResponse.startsWith('```')) {
                cleanedResponse = cleanedResponse.substring(3);
            }
            if (cleanedResponse.endsWith('```')) {
                cleanedResponse = cleanedResponse.substring(0, cleanedResponse.length - 3);
            }

            return JSON.parse(cleanedResponse.trim());
        } catch (error) {
            console.error('Error scoring proposal:', error);
            return { score: 0, analysis: 'Failed to score proposal' };
        }
    }

    /**
     * Compare multiple proposals and generate recommendation
     */
    async compareProposals(proposals: any[], rfp: any): Promise<any> {
        const proposalSummaries = proposals.map((p, idx) => ({
            vendorName: p.vendor?.name || 'Unknown',
            score: p.aiScore,
            pricing: p.parsedData?.pricing,
            timeline: p.parsedData?.deliveryTimeline,
        }));

        const prompt = `You are an AI assistant helping a procurement manager choose the best vendor.

RFP: ${rfp.title}
Budget: ${rfp.budget}

Proposals Summary:
${JSON.stringify(proposalSummaries, null, 2)}

Provide a comparison and recommendation in JSON format:
{
  "recommendation": "Which vendor to choose and why (2-3 sentences)",
  "comparisonSummary": "Brief comparison of key differences",
  "pros": ["List of pros for recommended vendor"],
  "cons": ["Potential concerns or cons"],
  "alternativeOption": "Second-best choice if applicable"
}

Return ONLY the JSON.`;

        try {
            const result = await this.model.generateContent(prompt);
            const response = result.response.text();

            let cleanedResponse = response.trim();
            if (cleanedResponse.startsWith('```json')) {
                cleanedResponse = cleanedResponse.substring(7);
            }
            if (cleanedResponse.startsWith('```')) {
                cleanedResponse = cleanedResponse.substring(3);
            }
            if (cleanedResponse.endsWith('```')) {
                cleanedResponse = cleanedResponse.substring(0, cleanedResponse.length - 3);
            }

            return JSON.parse(cleanedResponse.trim());
        } catch (error) {
            console.error('Error comparing proposals:', error);
            return {
                recommendation: 'Unable to generate comparison',
                comparisonSummary: 'Error occurred',
                pros: [],
                cons: [],
            };
        }
    }
}
