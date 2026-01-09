
import { GoogleGenAI, Type } from "@google/genai";


const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function callGeminiWithRetry(
prompt,
config,
maxRetries = 10,
onStatusChange)
{
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      return await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: config
      });
    } catch (error) {
      lastError = error;
      const errorMsg = JSON.stringify(error).toLowerCase();

      const isRateLimit =
      errorMsg.includes("429") ||
      errorMsg.includes("resource_exhausted") ||
      errorMsg.includes("quota") ||
      errorMsg.includes("too many requests");

      if (isRateLimit && attempt < maxRetries) {
        const waitTime = Math.pow(2, attempt) * 8000 + Math.random() * 4000;

        if (onStatusChange) {
          onStatusChange(`Rate limit hit. Cooling down for ${Math.round(waitTime / 1000)}s (Attempt ${attempt + 1}/${maxRetries})...`);
        }

        await sleep(waitTime);
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

const PRIORITY_TECH_CLUSTERS = [
{ name: "Microsoft Ecosystem", techs: ["SharePoint", "Power Platform", "Azure", "Copilot"] },
{ name: "Salesforce Development", techs: ["Apex", "Visualforce", "Sales Cloud"] },
{ name: "AI & ML", techs: ["OpenAI", "TensorFlow", "PyTorch"] },
{ name: "ERP & Finance", techs: ["SAP S/4HANA", "Oracle Cloud", "NetSuite"] }];


const VERIFICATION_TOOLKIT = [
"ZeroBounce", "Hunter.io", "NeverBounce", "QuickEmailVerification", "Verifalia", "MailerCheck",
"EmailListVerify", "Snov.io Verifier", "Mailfloss", "DeBounce", "Skrapp.io", "XVerify",
"Clearout", "Bounceless.io", "MillionVerifier", "MyEmailVerifier", "Email Checker",
"DataValidation", "EmailMarker", "VerifyBee", "ListClean", "EmailListValidation.com",
"EmailValidator.net", "MailChecker"];


export const fetchCompanies = async (
filters,
onBatchFound,
controls) =>
{
  const allCompanies = [];
  const allSources = [];
  const seenNames = new Set();

  const TOTAL_TARGET = filters.targetCount || 100;
  const BATCH_SIZE = 10;

  const orderedSizes = ['Small', 'Medium', 'Large'].filter((size) =>
  filters.companySizes.includes(size)
  );

  if (orderedSizes.length === 0) return { companies: [], sources: [] };

  const targetPerSize = Math.ceil(TOTAL_TARGET / orderedSizes.length);

  for (const size of orderedSizes) {
    let sizeCount = 0;
    const sizeMaxIterations = 25; // Increased to compensate for discarded duplicates

    for (let i = 0; i < sizeMaxIterations; i++) {
      if (controls.isCancelled() || allCompanies.length >= TOTAL_TARGET) break;
      if (sizeCount >= targetPerSize) break;

      while (controls.isPaused() && !controls.isCancelled()) {
        await sleep(500);
      }

      const cluster = PRIORITY_TECH_CLUSTERS[i % PRIORITY_TECH_CLUSTERS.length];

      const currentStatus = `Discovering unique ${size}-scale ${cluster.name} leads in ${filters.country}...`;
      if (controls.onStatusChange) {
        controls.onStatusChange(currentStatus);
      }

      // Provide existing company names to help Gemini avoid repeats
      const excludeList = Array.from(seenNames).slice(-60).join(", ");

      const prompt = `
        TASK: Generate a batch of exactly ${BATCH_SIZE} unique, REAL companies.
        
        STRICT UNIQUENESS RULES:
        1. DO NOT return companies already found: [${excludeList}]
        2. EACH COMPANY MUST BE DISTINCT. If a company has multiple offices, provide only the main headquarters.
        3. DO NOT list different branches or regional offices of the same company as separate entries.
        4. Focus on finding new entities that have not been mentioned before.

        TARGET CRITERIA:
        - Scale: ${size}
        - Country: ${filters.country}
        - Industry: ${filters.domain || 'Technology'}
        - Tech focus: ${filters.technology || cluster.techs.join(", ")}

        STRICT DATA VERIFICATION REQUIREMENTS:
        1. Find REAL decision makers (CEOs/Directors).
        2. MANDATORY: Identify the decision maker's full name AND their specific designation/title.
        3. Verify EVERY data point using the Verification Toolkit.
        4. For 'ceoVerificationSource', 'directEmailVerificationSource', and 'generalEmailVerificationSource', select an engine from: ${VERIFICATION_TOOLKIT.join(", ")}.
        5. Provide Direct Executive Emails and Company Hub Emails.
        6. Provide GPS (Latitude/Longitude).

        FORMAT: Return JSON only.
      `;

      const config = {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            companies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  address: { type: Type.STRING },
                  city: { type: Type.STRING },
                  country: { type: Type.STRING },
                  industry: { type: Type.STRING },
                  technology: { type: Type.ARRAY, items: { type: Type.STRING } },
                  ceoName: { type: Type.STRING },
                  ceoDesignation: { type: Type.STRING },
                  ceoVerified: { type: Type.BOOLEAN },
                  ceoVerificationSource: { type: Type.STRING },
                  email: { type: Type.STRING },
                  emailConfidence: { type: Type.INTEGER },
                  directEmailVerificationSource: { type: Type.STRING },
                  generalEmail: { type: Type.STRING },
                  generalEmailVerificationSource: { type: Type.STRING },
                  phone: { type: Type.STRING },
                  revenue: { type: Type.STRING },
                  companySize: { type: Type.STRING, enum: ["Small", "Medium", "Large"] },
                  websiteUrl: { type: Type.STRING },
                  linkedInUrl: { type: Type.STRING },
                  instagramUrl: { type: Type.STRING },
                  facebookUrl: { type: Type.STRING },
                  citations: { type: Type.ARRAY, items: { type: Type.STRING } },
                  rating: { type: Type.INTEGER },
                  latitude: { type: Type.NUMBER },
                  longitude: { type: Type.NUMBER }
                },
                required: ["name", "address", "city", "country", "industry", "technology", "ceoName", "ceoDesignation", "ceoVerified", "ceoVerificationSource", "email", "emailConfidence", "directEmailVerificationSource", "generalEmail", "generalEmailVerificationSource", "phone", "revenue", "companySize", "websiteUrl", "citations", "rating", "latitude", "longitude"]
              }
            }
          }
        }
      };

      try {
        const response = await callGeminiWithRetry(prompt, config, 10, controls.onStatusChange);
        const jsonText = response.text || '{"companies": []}';
        const parsed = JSON.parse(jsonText.replace(/```json/g, '').replace(/```/g, '').trim());

        const rawBatch = parsed.companies || [];
        const validatedBatch = [];

        for (const c of rawBatch) {
          // Strict deduplication based on lowercase name ONLY
          const nameKey = c.name.trim().toLowerCase();

          if (!seenNames.has(nameKey)) {
            seenNames.add(nameKey);
            validatedBatch.push({
              ...c,
              id: `c-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
            });
          } else {
            console.log(`Deduplicated: ${c.name} (${c.city})`);
          }
        }

        if (validatedBatch.length > 0) {
          allCompanies.push(...validatedBatch);
          sizeCount += validatedBatch.length;
          onBatchFound(validatedBatch);
        }

        allSources.push(...(response.candidates?.[0]?.groundingMetadata?.groundingChunks || []));

        // Balanced delay to avoid 429 while maintaining discovery speed
        await sleep(6000);
      } catch (error) {
        console.error(`Batch failed:`, error);
        await sleep(12000);
      }
    }
  }

  return { companies: allCompanies.slice(0, TOTAL_TARGET), sources: allSources };
};