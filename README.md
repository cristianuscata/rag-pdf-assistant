# RAG PDF Assistant

Asistente conversacional basado en **RAG (Retrieval Augmented Generation)** que indexa PDFs y responde preguntas sobre su contenido.

- **Backend**: TypeScript + Express + LangChain con arquitectura **DDD** (API-first).
- **Vector Store**: Pinecone (serverless, métrica `cosine`, dimensión 1024).
- **LLM**: Mistral `mistral-medium-latest`.
- **Embeddings**: Mistral `mistral-embed` (1024 dims).
- **Frontend**: React + Vite + TypeScript.
- **Deploy**: Dockerfiles listos para Railway.

## Estructura

```
rag-pdf-assistant/
├── backend/
│   └── src/
│       ├── domain/          # Entidades + interfaces (puertos)
│       ├── application/     # Casos de uso
│       ├── infrastructure/  # Pinecone, Mistral, PDF, env, DI
│       └── api/             # Express controllers + routes
└── frontend/
    └── src/
        ├── components/      # PDFUploader, Chat
        └── services/api.ts
```

## Endpoints

| Método | Ruta             | Descripción                                |
| ------ | ---------------- | ------------------------------------------ |
| GET    | `/api/health`    | Health check                               |
| POST   | `/api/documents` | Sube un PDF (`multipart/form-data`, `file`)|
| POST   | `/api/chat`      | `{ "question": "…", "topK": 4 }`           |

## Variables de entorno

### Backend (`backend/.env`)

```
PORT=3000
PINECONE_API_KEY=pc-…
PINECONE_INDEX_NAME=rag-assistant
PINECONE_CLOUD=aws
PINECONE_REGION=us-east-1
MISTRAL_API_KEY=PT-…
MISTRAL_LLM_MODEL=mistral-medium-latest
MISTRAL_EMBEDDING_MODEL=mistral-embed
CHUNK_SIZE=1000
CHUNK_OVERLAP=200
TOP_K=4
CORS_ORIGIN=*
```

### Frontend (`frontend/.env`)

```
VITE_API_URL=http://localhost:3000
```

## Probar local

Necesitas **Node.js 20+** y **npm**.

### 1. Backend

```powershell
cd backend
copy .env.example .env
# Edita .env y pon tus claves reales de PINECONE_API_KEY y MISTRAL_API_KEY
npm install
npm run dev
```

API arriba en `http://localhost:3000`. Verifica:

```powershell
curl http://localhost:3000/api/health
```

### 2. Frontend (en otra terminal)

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

App en `http://localhost:5173`.

### 3. Flujo de prueba

1. Abre `http://localhost:5173`.
2. Sube un PDF (la primera vez se crea el índice de Pinecone automáticamente).
3. Espera al confirmación de fragmentos indexados.
4. Haz una pregunta en el chat. Verás respuesta + fuentes (fragmentos recuperados).

## Probar la API directamente (sin frontend)

```powershell
# Subir un PDF
curl -X POST http://localhost:3000/api/documents -F "file=@./mi-archivo.pdf"

# Preguntar
curl -X POST http://localhost:3000/api/chat `
  -H "Content-Type: application/json" `
  -d '{ "question": "¿De qué trata el documento?" }'
```

## Deploy en Railway

1. Sube el repo a GitHub.
2. En Railway crea **dos servicios** desde el mismo repo:
   - **Backend** con root `backend/` (lee `backend/railway.json` y `backend/Dockerfile`).
     - Define las variables de entorno listadas arriba.
     - Railway asigna `PORT` automáticamente; el server lo respeta.
   - **Frontend** con root `frontend/` (lee `frontend/railway.json` y `frontend/Dockerfile`).
     - Define el build arg `VITE_API_URL` con la URL pública del backend (por ejemplo `https://tu-backend.up.railway.app`).
3. Habilita un dominio público en cada servicio.

## Notas técnicas

- El índice de Pinecone se crea automáticamente la primera vez que subes un PDF si no existe.
- El backend usa `multer` con almacenamiento en memoria (`limit 25 MB` por PDF).
- Los chunks se generan con `RecursiveCharacterTextSplitter` de LangChain.
- Las respuestas del LLM incluyen las fuentes (fragmento + score) recuperadas de Pinecone para auditabilidad.
