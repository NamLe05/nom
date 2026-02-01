import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Gemini API client
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
  console.warn('Gemini API key not configured. AI features will be disabled.');
}

const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Get the Gemini Pro model
export const gemini = genAI?.getGenerativeModel({ model: 'gemini-1.5-flash' });

// ============================================
// Company Analysis
// ============================================

export interface CompanyAnalysisResult {
  name: string;
  description: string;
  services: string[];
  targetIndustries: string[];
  differentiators: string[];
}

export async function analyzeCompanyWebsite(
  websiteContent: string
): Promise<CompanyAnalysisResult | null> {
  if (!gemini) return null;

  const prompt = `Analyze this company website and extract:
1. Company name
2. What they do (2-3 sentences)
3. Their main services/products (list)
4. Target industries they serve
5. Key differentiators

Website content:
${websiteContent}

Respond in JSON format:
{
  "name": "",
  "description": "",
  "services": [],
  "targetIndustries": [],
  "differentiators": []
}`;

  try {
    const result = await gemini.generateContent(prompt);
    const response = result.response.text();

    // Extract JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return null;
  } catch (error) {
    console.error('Error analyzing company website:', error);
    return null;
  }
}

// ============================================
// Client Research
// ============================================

export interface ClientResearchResult {
  description: string;
  industry: string;
  size: string;
  recentNews: string[];
  keyPeople: Array<{ name: string; role: string }>;
  painPoints: string[];
  potentialNeeds: string[];
}

export async function researchClient(
  clientName: string,
  clientWebsite: string,
  websiteContent: string,
  companyContext: string
): Promise<ClientResearchResult | null> {
  if (!gemini) return null;

  const prompt = `Research this company for a sales/partnership meeting:

Company: ${clientName}
Website: ${clientWebsite}
Website Content: ${websiteContent}

Extract and analyze:
1. Company description (what they do)
2. Industry and market position
3. Company size estimate
4. Recent news or announcements
5. Key people (executives, decision makers)
6. Likely pain points based on their industry
7. Their potential needs that align with our services

Our company context:
${companyContext}

Respond in JSON format:
{
  "description": "",
  "industry": "",
  "size": "",
  "recentNews": [],
  "keyPeople": [{"name": "", "role": ""}],
  "painPoints": [],
  "potentialNeeds": []
}`;

  try {
    const result = await gemini.generateContent(prompt);
    const response = result.response.text();

    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return null;
  } catch (error) {
    console.error('Error researching client:', error);
    return null;
  }
}

// ============================================
// Meeting Preparation
// ============================================

export interface MeetingPrepResult {
  summary: string;
  talkingPoints: string[];
  questionsToAsk: string[];
  predictedObjections: Array<{ objection: string; response: string }>;
  relevantCaseStudies: string[];
}

export async function prepareMeetingBrief(
  companyContext: string,
  clientData: string,
  previousContext: string
): Promise<MeetingPrepResult | null> {
  if (!gemini) return null;

  const prompt = `Prepare a meeting brief for an upcoming client meeting.

Our Company:
${companyContext}

Client:
${clientData}

Previous meetings/notes:
${previousContext}

Generate:
1. Executive summary (3-4 sentences on what we know and our goals)
2. 5 talking points tailored to their needs
3. 5 questions to ask them
4. 3 likely objections they might raise + suggested responses
5. Relevant case studies from our portfolio that match their industry/needs

Respond in JSON format:
{
  "summary": "",
  "talkingPoints": [],
  "questionsToAsk": [],
  "predictedObjections": [{"objection": "", "response": ""}],
  "relevantCaseStudies": []
}`;

  try {
    const result = await gemini.generateContent(prompt);
    const response = result.response.text();

    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return null;
  } catch (error) {
    console.error('Error preparing meeting brief:', error);
    return null;
  }
}

// ============================================
// Post-Meeting Analysis
// ============================================

export interface PostMeetingResult {
  keyDecisions: string[];
  actionItems: Array<{ task: string; owner: 'us' | 'them'; dueDate?: string }>;
  concerns: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
  nextSteps: string;
  followUpEmail: string;
}

export async function analyzeTranscript(
  clientName: string,
  date: string,
  transcript: string
): Promise<PostMeetingResult | null> {
  if (!gemini) return null;

  const prompt = `Analyze this meeting transcript and extract insights.

Meeting with: ${clientName}
Date: ${date}
Transcript:
${transcript}

Extract:
1. Key decisions made
2. Action items (specify owner: us or them)
3. Concerns or objections raised
4. Overall sentiment (positive/neutral/negative)
5. Recommended next steps
6. Draft follow-up email (professional, concise, references specific discussion points)

Respond in JSON format:
{
  "keyDecisions": [],
  "actionItems": [{"task": "", "owner": "us|them"}],
  "concerns": [],
  "sentiment": "positive|neutral|negative",
  "nextSteps": "",
  "followUpEmail": ""
}`;

  try {
    const result = await gemini.generateContent(prompt);
    const response = result.response.text();

    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return null;
  } catch (error) {
    console.error('Error analyzing transcript:', error);
    return null;
  }
}

// ============================================
// Ask Anything
// ============================================

export async function askAboutClient(
  question: string,
  clientContext: string
): Promise<string | null> {
  if (!gemini) return null;

  const prompt = `You are an AI assistant helping a Product Manager prepare for client meetings.

Context about the client:
${clientContext}

User question: ${question}

Provide a helpful, concise answer based on the available context. If the information isn't available in the context, say so clearly.`;

  try {
    const result = await gemini.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error('Error asking about client:', error);
    return null;
  }
}
