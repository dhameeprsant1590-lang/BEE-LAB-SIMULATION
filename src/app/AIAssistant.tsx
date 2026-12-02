import { FormEvent, useState } from 'react';
import { Bot, LogOut, Send, Trash2 } from 'lucide-react';

type Message = { role: 'user' | 'assistant'; content: string };
type Props = { token: string; language: 'en' | 'ne'; onLogout: () => void };
const apiBase = (import.meta.env.VITE_AI_API_URL || '').replace(/\/$/, '');

export function AILogin({ onLogin, language }: { onLogin: (token: string) => void; language: 'en' | 'ne' }) {
  const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setLoading(true);
    try {
      const response = await fetch(`${apiBase}/api/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Login failed.');
      onLogin(data.accessToken);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not reach the private assistant backend.'); }
    finally { setLoading(false); }
  }
  return <section className="ai-auth panel"><div className="ai-icon"><Bot size={24}/></div><div className="eyebrow">PRIVATE OWNER ACCESS</div><h1>{language === 'ne' ? 'निजी AI सहायक' : 'Private AI Assistant'}</h1><p>{language === 'ne' ? 'जारी राख्न आफ्नो पासवर्ड प्रविष्ट गर्नुहोस्।' : 'Enter your owner password to continue.'}</p><form onSubmit={submit}><label htmlFor="ai-password">{language === 'ne' ? 'पासवर्ड' : 'Password'}</label><input id="ai-password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required maxLength={256}/><button className="button button-primary" disabled={loading || !apiBase}>{loading ? 'Signing in…' : 'Sign in privately'}</button></form>{!apiBase&&<div className="error-box">Backend URL is not configured. Set VITE_AI_API_URL when building the frontend.</div>}{error&&<div className="error-box">{error}</div>}</section>;
}

export function AIAssistant({ token, language, onLogout }: Props) {
  const [messages, setMessages] = useState<Message[]>([]); const [input, setInput] = useState(''); const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  async function send(event: FormEvent) {
    event.preventDefault(); const question = input.trim(); if (!question || loading) return;
    const next: Message[] = [...messages, { role: 'user', content: question }]; setMessages(next); setInput(''); setError(''); setLoading(true);
    try {
      const response = await fetch(`${apiBase}/api/ai`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ messages: next, language }) });
      const data = await response.json(); if (!response.ok) { if (response.status === 401) onLogout(); throw new Error(data.error || 'Request failed.'); }
      setMessages([...next, { role: 'assistant', content: data.answer }]);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not reach the AI service.'); }
    finally { setLoading(false); }
  }
  return <section className="ai-page"><div className="page-title"><div><div className="eyebrow"><span className="eyebrow-line"/>PRIVATE · OPENAI POWERED</div><h1>{language === 'ne' ? 'विद्युत् इन्जिनियरिङ सहायक' : 'Electrical Engineering Tutor'}</h1><p>Ask about circuits, laws, and worked concepts in English or Nepali.</p></div><div className="ai-toolbar"><button className="button button-quiet" onClick={() => { setMessages([]); setError(''); }}><Trash2 size={15}/> Clear</button><button className="button button-quiet" onClick={onLogout}><LogOut size={15}/> Log out</button></div></div><div className="panel ai-chat"><div className="ai-messages" aria-live="polite">{messages.length === 0&&<div className="ai-empty"><Bot size={27}/><h2>What would you like to understand?</h2><p>Try Kirchhoff’s laws, nodal analysis, Thevenin’s theorem, or a circuit concept.</p><small>AI explanations are generated. Use BEE LAB’s numerical solver for verified calculations.</small></div>}{messages.map((message,i)=><article className={`ai-message ${message.role}`} key={i}><b>{message.role === 'user' ? 'You' : 'BEE LAB Tutor'}</b><p>{message.content}</p></article>)}{loading&&<div className="ai-message assistant"><b>BEE LAB Tutor</b><p className="ai-loading">Thinking…</p></div>}</div><form className="ai-compose" onSubmit={send}><textarea aria-label="Your question" value={input} onChange={e=>setInput(e.target.value)} placeholder={language === 'ne' ? 'आफ्नो प्रश्न लेख्नुहोस्…' : 'Ask an electrical engineering question…'} maxLength={4000} rows={2}/><button className="button button-primary" disabled={loading || !input.trim()} aria-label="Send question"><Send size={16}/> Send</button></form>{error&&<div className="error-box ai-error">{error}</div>}</div></section>;
}
