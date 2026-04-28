'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const API = process.env.NEXT_PUBLIC_API_URL;

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    setLoading(false);

    if (res.status === 409) { setError('Email sudah terdaftar'); return; }
    if (!res.ok) { setError('Registrasi gagal, coba lagi'); return; }

    router.push('/login?registered=1');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-xl bg-white p-8 shadow">
        <h1 className="text-2xl font-bold">Daftar Akun</h1>
        <p className="text-sm text-gray-400">DocAsk — Employee Registration</p>

        {error && <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-500">{error}</p>}

        <div className="space-y-3">
          <input
            className="input"
            placeholder="Nama lengkap"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            className="input"
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            className="input"
            placeholder="Password (min. 8 karakter)"
            type="password"
            minLength={8}
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            required
          />
        </div>

        <button className="btn w-full" type="submit" disabled={loading}>
          {loading ? 'Mendaftar…' : 'Daftar'}
        </button>

        <p className="text-center text-sm text-gray-500">
          Sudah punya akun?{' '}
          <Link href="/login" className="text-blue-600 hover:underline">Login</Link>
        </p>
      </form>
    </div>
  );
}
