import { FormEvent, useEffect, useRef, useState } from 'react';
import './chatbot.css';

type ChatMessage = { role: 'user' | 'assistant'; content: string };
const welcome: ChatMessage = {
  role: 'assistant',
  content: 'Hey! Ask me about Mayank’s cybersecurity skills, projects, education, or experience.',
};
const suggestions = ['Tell me about the SOC Home Lab', 'What tools does Mayank use?', 'How can I contact him?'];
const chatApiBase = import.meta.env.VITE_CHAT_API_URL?.replace(/\/$/, '')
  || (import.meta.env.DEV ? 'https://mayank-portfolio-v6ev.onrender.com' : '');

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([welcome]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [eyeFlash, setEyeFlash] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, busy, open]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);

  async function send(question: string) {
    const content = question.trim();
    if (!content || busy) return;
    const conversation = [...messages, { role: 'user' as const, content }].slice(-12);
    setMessages(conversation);
    setDraft('');
    setBusy(true);
    try {
      const response = await fetch(`${chatApiBase}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: conversation }),
      });
      const raw = await response.text();
      let data: { answer?: string; error?: string };
      try {
        data = JSON.parse(raw) as { answer?: string; error?: string };
      } catch {
        throw new Error('The chat service is unavailable. Start the project with npm run dev and try again.');
      }
      if (!response.ok || !data.answer) throw new Error(data.error || 'The assistant could not answer just now.');
      setMessages(current => [...current, { role: 'assistant' as const, content: data.answer! }].slice(-12));
    } catch (error) {
      const message = error instanceof TypeError
        ? 'Could not reach the chat service. Start the project with npm run dev and try again.'
        : error instanceof Error ? error.message : 'The assistant could not answer just now.';
      setMessages(current => [...current, { role: 'assistant' as const, content: message }].slice(-12));
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(draft);
  }

  return <div className="portfolio-chat">
    {open && <section className="chat-panel" aria-label="Portfolio assistant" aria-live="polite">
      <header className="chat-header">
        <div className="chat-avatar" aria-hidden="true">M<span>.</span></div>
        <div className="chat-heading"><strong>PORTFOLIO ASSISTANT</strong><span><i /> GROQ · ONLINE</span></div>
        <button className="chat-close" type="button" aria-label="Close chat" onClick={() => setOpen(false)}>×</button>
      </header>
      <div className="chat-messages" role="log" aria-label="Conversation" aria-live="polite">
        {messages.map((message, index) => <div className={`chat-message ${message.role}`} key={`${index}-${message.role}`}>
          {message.content}
        </div>)}
        {busy && <div className="chat-message assistant typing" aria-label="Assistant is thinking"><i /><i /><i /></div>}
        {messages.length === 1 && <div className="chat-suggestions">{suggestions.map(item => <button type="button" key={item} disabled={busy} onClick={() => void send(item)}>{item}<span>↗</span></button>)}</div>}
        <div ref={endRef} />
      </div>
      <form className="chat-form" onSubmit={onSubmit}>
        <textarea ref={inputRef} value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(draft); } }} placeholder="Ask about the portfolio…" aria-label="Your question" rows={1} maxLength={1600} disabled={busy} />
        <button type="submit" aria-label="Send message" disabled={!draft.trim() || busy}>↑</button>
      </form>
      <div className="chat-footnote">ABOUT MAYANK · NO PERSONAL DATA STORED</div>
    </section>}
    <button className={`chat-launcher ${open ? 'is-open' : ''} ${eyeFlash ? 'eye-flash' : ''}`} type="button" onClick={() => { setEyeFlash(true); window.setTimeout(() => setEyeFlash(false), 700); window.setTimeout(() => setOpen(value => !value), 160); }} aria-expanded={open} aria-label={open ? 'Close portfolio assistant' : 'Open portfolio assistant'}>
      {open ? <span className="launcher-x">&#215;</span> : <>
        <span className="eye-control-art" aria-hidden="true"><svg className="eye-filter-defs" aria-hidden="true"><filter id="eye-red-only"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  2 -1 -1 0 0" /></filter></svg><img src="https://cdn.idntimes.com/content-images/duniaku/post/20240915/imu-one-piece-eyes-a81943f18f450696d37cf99c7797b350.jpg" alt="" /><i className="eye-lid eye-lid-left" /><i className="eye-lid eye-lid-right" /></span>
        <span className="robot-tip">ASK MAYANK <b>↗</b></span>
      </>}
    </button>
  </div>;
}
