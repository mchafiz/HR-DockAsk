'use client';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';

const API = process.env.NEXT_PUBLIC_API_URL;

export default function AskPage() {
  const { ready } = useAuth('user');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(''); setAnswer(''); setSources([]);
    const token = localStorage.getItem('token');
    const res = await fetch(`${API}/qa/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ question }),
    });
    setLoading(false);
    if (res.status === 403) { setError('Your account is disabled. You cannot ask questions.'); return; }
    if (!res.ok) { setError('Something went wrong'); return; }
    const data = await res.json();
    setAnswer(data.answer);
    setSources(data.sources || []);
  };

  if (!ready) return null;

  return (
    <>
    <Navbar role="user" />
    <div className="mx-auto max-w-2xl p-6 space-y-6">
      <h1 className="text-2xl font-bold">Ask a Question</h1>
      <form onSubmit={ask} className="space-y-3">
        <textarea className="input h-24 resize-none" placeholder="Type your question…"
          value={question} onChange={e => setQuestion(e.target.value)} maxLength={500} required />
        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'Thinking…' : 'Ask'}
        </button>
      </form>
      {error && <p className="text-red-500">{error}</p>}
      {answer && (
        <div className="rounded-xl bg-white p-6 shadow space-y-3">
          <p className="font-medium">Answer</p>
          <p className="whitespace-pre-wrap">{answer}</p>
          {sources.length > 0 && (
            <div className="space-y-1 border-t pt-3 mt-3">
              <p className="text-xs font-medium text-gray-500">Sumber referensi:</p>
              {sources.map((s, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="rounded bg-blue-50 px-2 py-0.5 text-blue-600 font-medium">
                    {s.document_name || 'Dokumen'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
    </>
  );
}
