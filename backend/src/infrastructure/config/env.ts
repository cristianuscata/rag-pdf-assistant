import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function optional(name: string, fallback: string): string {
  const value = process.env[name];
  return value && value.trim() !== '' ? value : fallback;
}

function intOptional(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const env = {
  port: intOptional('PORT', 3000),
  nodeEnv: optional('NODE_ENV', 'development'),
  corsOrigin: optional('CORS_ORIGIN', '*'),

  pinecone: {
    apiKey: required('PINECONE_API_KEY'),
    indexName: optional('PINECONE_INDEX_NAME', 'rag-assistant'),
    cloud: optional('PINECONE_CLOUD', 'aws'),
    region: optional('PINECONE_REGION', 'us-east-1'),
  },

  mistral: {
    apiKey: required('MISTRAL_API_KEY'),
    llmModel: optional('MISTRAL_LLM_MODEL', 'mistral-medium-latest'),
    embeddingModel: optional('MISTRAL_EMBEDDING_MODEL', 'mistral-embed'),
  },

  chunking: {
    chunkSize: intOptional('CHUNK_SIZE', 1000),
    chunkOverlap: intOptional('CHUNK_OVERLAP', 200),
  },

  retrieval: {
    topK: intOptional('TOP_K', 4),
  },
};

export type Env = typeof env;
