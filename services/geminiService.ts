
import { GoogleGenAI } from "@google/genai";

export class GeminiService {
  /**
   * Always create a new instance right before the call to ensure 
   * we use the most up-to-date API key from the environment.
   */
  private getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  // Analyze school performance metrics using the flash model for speed and efficiency.
  async generateSchoolSummary(stats: any) {
    try {
      const ai = this.getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze the following school data and provide a concise strategic executive summary (max 3 points) for the principal. Focus on trends and areas of improvement: ${JSON.stringify(stats)}`,
        config: {
          temperature: 0.7,
        }
      });
      // The text property returns the generated string output directly.
      return response.text;
    } catch (error) {
      console.error("Gemini AI generateSchoolSummary Error:", error);
      throw error;
    }
  }

  // Professional administrative consultation using the pro model for complex reasoning.
  async askQuestion(question: string) {
    try {
      const ai = this.getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: question,
        config: {
          systemInstruction: "You are a professional school management consultant assistant. Provide data-driven, practical advice for educational administrators.",
        }
      });
      // The text property returns the generated string output directly.
      return response.text;
    } catch (error) {
      console.error("Gemini AI askQuestion Error:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
