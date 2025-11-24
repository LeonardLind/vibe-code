import { GoogleGenAI } from "@google/genai";

export const generateSustainabilityReport = async (): Promise<string> => {
  // Initialize the client directly with the environment variable as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        You are an environmental data analyst for R-evolution.
        Generate a short, punchy, and optimistic executive summary (max 100 words) of a scanned tropical rainforest patch.
        Mention "Carbon Stock Estimates", "Biodiversity Index", and "Voxel-based Canopy Analysis".
        Do not use markdown formatting like bold or italics, just plain text.
        End with a call to action about investing in green tech.
      `,
    });
    return response.text || "Analysis complete. Data integrity nominal.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to connect to analysis server. Please check connection.";
  }
};