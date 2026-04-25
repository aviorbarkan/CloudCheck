import { GoogleGenAI } from '@google/genai';
import { AWSNetworkConfig, AnalysisResult } from '../types';
import { NETWORK_EXPERT_PROMPT } from './prompts';

export class GeminiAgent {
  private ai: GoogleGenAI;
  private model: string;

  constructor(apiKey?: string, model: string = 'gemini-2.5-pro') {
    this.ai = new GoogleGenAI({
      apiKey: apiKey || process.env.GEMINI_API_KEY,
    });
    this.model = model;
  }

  async analyzeNetwork(config: AWSNetworkConfig): Promise<AnalysisResult> {
    try {
      const response = await this.ai.models.generateContent({
        model: this.model,
        contents: [
          {
            role: 'user',
            parts: [
              { text: `Analyze the following AWS network configuration:\n\n${JSON.stringify(config, null, 2)}` }
            ]
          }
        ],
        config: {
          systemInstruction: {
             parts: [{ text: NETWORK_EXPERT_PROMPT }]
          },
          responseMimeType: "application/json",
        }
      });

      const responseText = response.text;
      
      try {
        return JSON.parse(responseText || '{}') as AnalysisResult;
      } catch (parseError) {
        console.error("Failed to parse JSON response from Gemini:", responseText);
        throw new Error("Invalid JSON response from Gemini.");
      }
    } catch (error) {
      console.error("Error communicating with Gemini API:", error);
      throw error;
    }
  }
}
