# Backend (Express + OpenAI Vision)

## Setup
```bash
npm install
cp .env.example .env
# edit .env and set OPENAI_API_KEY
npm run dev
```

Health check:
- http://localhost:8080/health

API:
- POST http://localhost:8080/api/classify
  - multipart/form-data:
    - image: file
    - category: vegetables | chess | weather
