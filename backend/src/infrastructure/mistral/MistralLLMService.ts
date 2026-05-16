import { ChatMistralAI } from '@langchain/mistralai';
import { AIMessage, HumanMessage, SystemMessage } from '@langchain/core/messages';
import { ILLMService, LLMMessage } from '../../domain/services/ILLMService';

export interface MistralLLMConfig {
  apiKey: string;
  model: string;
  temperature?: number;
}

export class MistralLLMService implements ILLMService {
  private readonly llm: ChatMistralAI;

  constructor(config: MistralLLMConfig) {
    this.llm = new ChatMistralAI({
      apiKey: config.apiKey,
      model: config.model,
      temperature: config.temperature ?? 0.2,
    });
  }

  async generate(messages: LLMMessage[]): Promise<string> {
    const lcMessages = messages.map((m) => {
      switch (m.role) {
        case 'system':
          return new SystemMessage(m.content);
        case 'assistant':
          return new AIMessage(m.content);
        case 'user':
        default:
          return new HumanMessage(m.content);
      }
    });

    const response = await this.llm.invoke(lcMessages);
    const content = response.content;
    if (typeof content === 'string') return content;
    if (Array.isArray(content)) {
      return content
        .map((c) => (typeof c === 'string' ? c : 'text' in c ? c.text : ''))
        .join('');
    }
    return String(content ?? '');
  }
}
