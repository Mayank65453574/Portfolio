# Portfolio assistant

This folder contains the React chat widget and its Express/LangChain API. The browser sends chat messages to the local `/api/chat` endpoint. The server calls Groq with `openai/gpt-oss-20b`; the API key stays server-side.

## Configure

1. Revoke the Groq key previously pasted into chat and create a replacement.
2. Copy the root `.env.example` to `.env.local`.
3. Put the replacement in `GROQ_API_KEY` in `.env.local`. This file is ignored by Git.
4. Run `npm install` and `npm run dev` from the project root. Vite serves the UI on port 5188 and proxies `/api` to the chatbot API on port 3101.

The assistant uses only portfolio facts included in `server.ts`, keeps conversation history in browser memory, and applies a small per-IP request limit.

## Deploy the portfolio and API together on Render

The root `render.yaml` defines one Node web service. It builds the React site and chatbot API, serves both from the same origin, and checks `/api/health` after startup.

1. Push this repository to GitHub.
2. In Render, create a new Blueprint from `Mayank65453574/Portfolio` and select the `main` branch.
3. When Render prompts for `GROQ_API_KEY`, enter a newly generated Groq key. Keep it in Render's environment settings; never commit it to GitHub.
4. Deploy the Blueprint. Use the Render service URL as the live portfolio URL; chat requests then reach `/api/chat` on that same service.

For local development, use `npm run dev` and keep `GROQ_API_KEY` in the ignored `.env.local` file.
The frontend defaults to the Render API URL, so Vercel and local builds work without exposing the Groq key. Set `VITE_CHAT_API_URL` only if you move the API to a different host.
