# Portfolio assistant

This folder contains the React chat widget and its Express/LangChain API. The browser sends chat messages to the local `/api/chat` endpoint. The server calls Groq with `openai/gpt-oss-20b`; the API key stays server-side.

## Configure

1. Revoke the Groq key previously pasted into chat and create a replacement.
2. Copy the root `.env.example` to `.env.local`.
3. Put the replacement in `GROQ_API_KEY` in `.env.local`. This file is ignored by Git.
4. Run `npm install` and `npm run dev` from the project root. Vite serves the UI on port 5188 and proxies `/api` to the chatbot API on port 3101.

The assistant uses only portfolio facts included in `server.ts`, keeps conversation history in browser memory, and applies a small per-IP request limit.
