export class Document {
  constructor(
    public readonly id: string,
    public readonly filename: string,
    public readonly content: string,
    public readonly uploadedAt: Date = new Date(),
    public readonly metadata: Record<string, unknown> = {}
  ) {
    if (!id) throw new Error('Document id is required');
    if (!filename) throw new Error('Document filename is required');
    if (!content || content.trim().length === 0) {
      throw new Error('Document content cannot be empty');
    }
  }
}
