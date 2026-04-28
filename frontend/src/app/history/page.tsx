'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';

const API = process.env.NEXT_PUBLIC_API_URL;

export default function HistoryPage() {
  const { ready } = useAuth('user');
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    if (!ready) return;
    const token = localStorage.getItem('token');
    fetch(`${API}/qa/history`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setItems).catch(() => null);
  }, []);

  if (!ready) return null;

  return (
    <>
    <Navbar role="user" />
    <div className="mx-auto max-w-2xl p-6 space-y-4">
      <h1 className="text-2xl font-bold">My Q&A History</h1>
      {items.length === 0 && <p className="text-gray-400">No questions yet.</p>}
      {items.map(item => (
        <div key={item.id} className="rounded-xl bg-white p-5 shadow space-y-2">
          <p className="font-medium text-blue-700">{item.question}</p>
          <p className="text-sm whitespace-pre-wrap">{item.answer}</p>
          <p className="text-xs text-gray-400">{new Date(item.createdAt).toLocaleString()}</p>
        </div>
      ))}
    </div>
    </>
  );
}
