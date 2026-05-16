export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ILLMService {
  generate(messages: LLMMessage[]): Promise<string>;
}
