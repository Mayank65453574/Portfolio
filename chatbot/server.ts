import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import { ChatGroq } from '@langchain/groq';
import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts';
import { AIMessage, HumanMessage } from '@langchain/core/messages';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { resolve } from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: resolve(process.cwd(), '.env.local') });

const app = express();
const port = Number(process.env.PORT || process.env.CHATBOT_PORT || 3101);
const maxChars = 1600;
const maxHistory = 12;
const rateWindowMs = 60_000;
const rateLimit = new Map<string, { count: number; expiresAt: number }>();

app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));

const allowedOrigins = new Set((process.env.CORS_ORIGINS || [
  'http://localhost:5173', 'http://127.0.0.1:5173',
  'http://localhost:5188', 'http://127.0.0.1:5188',
].join(',')).split(',').map((origin) => origin.trim()).filter(Boolean));
app.use((req, res, next) => {
  const origin = req.get('Origin');
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.vary('Origin');
  }
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.post('/api/chat', (req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip || 'local';
  const now = Date.now();
  const prior = rateLimit.get(ip);
  if (prior && prior.expiresAt > now && prior.count >= 20) {
    res.status(429).json({ error: 'A few too many questions at once. Please try again shortly.' });
    return;
  }
  if (!prior || prior.expiresAt <= now) rateLimit.set(ip, { count: 1, expiresAt: now + rateWindowMs });
  else prior.count += 1;
  next();
}, async (req: Request, res: Response) => {
  if (!process.env.GROQ_API_KEY) {
    res.status(503).json({ error: 'The portfolio assistant is not configured yet.' });
    return;
  }

  const incoming = req.body?.messages;
  if (!Array.isArray(incoming) || incoming.length < 1 || incoming.length > maxHistory) {
    res.status(400).json({ error: 'Please send a valid chat message.' });
    return;
  }

  const messages = incoming.filter((item: unknown): item is { role: string; content: string } => {
    if (!item || typeof item !== 'object') return false;
    const value = item as Record<string, unknown>;
    return (value.role === 'user' || value.role === 'assistant') && typeof value.content === 'string';
  }).map((item: { role: string; content: string }) => ({
    role: item.role,
    content: item.content.trim().slice(0, maxChars),
  })).filter((item: { role: string; content: string }) => item.content.length > 0);

  const last = messages[messages.length - 1];
  if (!last || last.role !== 'user') {
    res.status(400).json({ error: 'Please send a question to the assistant.' });
    return;
  }

  const question = last.content;
  const history = messages.slice(0, -1).map((item: { role: string; content: string }) =>
    item.role === 'assistant' ? new AIMessage(item.content) : new HumanMessage(item.content));

  const systemContext = `You are the portfolio assistant for Mayank Sharma. Answer questions about his portfolio using only the verified facts below. Keep replies concise, friendly, and useful. If a requested fact is missing, say it is not listed in the portfolio. Do not invent achievements, project links, dates, or certifications. Do not claim GitHub account ownership has been verified. If asked about topics unrelated to Mayank's portfolio, briefly say you can help with his background, skills, projects, education, internship, and contact details.

Verified portfolio facts:
- Mayank Sharma is a Computer Science Engineering student/graduate profile focused on cybersecurity, SOC operations, SIEM monitoring, threat detection, incident response, ethical hacking, network analysis, Linux security, and vulnerability assessment.
- B.Tech in Computer Science Engineering at DAV Institute of Engineering and Technology, Jalandhar, August 2022 to July 2026, CGPA 7.53.
- Class XII CBSE at Dalhousie Public School, April 2020 to July 2021, 85%.
- IT Intern at Dish TV India Limited, Noida, February 2026 to May 2026. Work included helping day-to-day IT operations, exposure to enterprise IT infrastructure, and technical problem-solving.
- Projects: SOC Home Lab (Wazuh, Kali Linux, Ubuntu, Sysmon, Wireshark, MITRE ATT&CK, VMware); CyberReconX (Linux, Bash, Python, Nmap, Wireshark, TCP/IP); Airport Networking (Cisco Packet Tracer, VLANs, routing, ACLs, port security).
- Certifications: Industrial Training Certificate (May 2026); Python and Ethical Hacking (September 2025); Fundamentals of Cyber Security ISO-9001:2015 (July 2024); Linux Command Line Basic (January 2024).
- Skills/tools include Python, Bash, Wireshark, Burp Suite, Nmap, Git/GitHub, Kali Linux, Ubuntu, VMware, Autopsy, SleuthKit, Ghidra, MobSF, and Matplotlib.
- Contact email: mayanksharmaeq@gmail.com. Phone: +91 8810241606. LinkedIn: linkedin.com/in/mayank-sharma-64802a390. GitHub profile URL shown in portfolio: github.com/DevMaheshBatta.`;

  try {
    const model = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
      temperature: 0.2,
      maxTokens: 500,
    });
    const prompt = ChatPromptTemplate.fromMessages([
      ['system', systemContext],
      new MessagesPlaceholder('history'),
      ['human', '{question}'],
    ]);
    const chain = prompt.pipe(model).pipe(new StringOutputParser());
    const answer = await chain.invoke({ history, question });
    res.json({ answer });
  } catch (error) {
    console.error('Portfolio chatbot request failed:', error instanceof Error ? error.message : 'Unknown error');
    res.status(502).json({ error: 'I could not reach the assistant right now. Please try again in a moment.' });
  }
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'Chat API route not found.' }));

if (process.env.NODE_ENV === 'production') {
  const distPath = resolve(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (_req, res) => res.sendFile(resolve(distPath, 'index.html')));
}

app.listen(port, '0.0.0.0', () => {
  console.log(`Portfolio app ready on port ${port}`);
});
