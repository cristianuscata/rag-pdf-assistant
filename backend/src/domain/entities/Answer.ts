export interface AnswerSource {
  documentId: string;
  filename: string;
  chunkIndex: number;
  text: string;
  score: number;
}

export class Answer {
  constructor(
    public readonly question: string,
    public readonly text: string,
    public readonly sources: AnswerSource[],
    public readonly createdAt: Date = new Date()
  ) {
    if (!question) throw new Error('Answer question is required');
    if (!text) throw new Error('Answer text is required');
  }
}
