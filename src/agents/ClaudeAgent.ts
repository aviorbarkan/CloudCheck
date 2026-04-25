import Anthropic from '@anthropic-ai/sdk';
import { AWSNetworkConfig, AnalysisResult } from '../types';
import { NETWORK_EXPERT_PROMPT } from './prompts';

export class ClaudeAgent {
  private client: Anthropic;
  private model: string;

  constructor(apiKey?: string, model: string = 'claude-3-5-sonnet-20240620') {
    this.client = new Anthropic({
      apiKey: apiKey || process.env.ANTHROPIC_API_KEY,
    });
    this.model = model;
  }

  async analyzeNetwork(config: AWSNetworkConfig): Promise<AnalysisResult> {
    try {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 4096,
        system: NETWORK_EXPERT_PROMPT,
        messages: [
          {
            role: 'user',
            content: `Analyze the following AWS network configuration:\n\n${JSON.stringify(config, null, 2)}`,
          },
        ],
      });

      const responseText = response.content[0].type === 'text' ? response.content[0].text : '{}';
      
      try {
        return JSON.parse(responseText) as AnalysisResult;
      } catch (parseError) {
        console.error("Failed to parse JSON response from Claude:", responseText);
        throw new Error("Invalid JSON response from Claude.");
      }
    } catch (error) {
      console.error("Error communicating with Claude API:", error);
      throw error;
    }
  }
}
