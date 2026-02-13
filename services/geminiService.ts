
import { GoogleGenAI } from "@google/genai";

const getAIClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateReportSummary = async (data: any) => {
  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a short executive summary for Alemar Budgetel Hotel performance based on this data: ${JSON.stringify(data)}. Mention occupancy and revenue potential.`,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text;
  } catch (error) {
    console.error("AI report error:", error);
    return "Unable to generate summary at this time.";
  }
};

export const guestInquiry = async (inquiry: string) => {
  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a helpful concierge for Alemar Budgetel Hotel. Answer this guest inquiry: "${inquiry}". We offer 3hr, 12hr, and 24hr stays. Room types: Single to Super Duper.`,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text;
  } catch (error) {
    console.error("AI guest inquiry error:", error);
    return "I'm sorry, I'm having trouble connecting to my service. Please try again or visit our front desk.";
  }
};
