'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

const API = process.env.NEXT_PUBLIC_API_URL;

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (params.get('registered')) setSuccess('Registrasi berhasil! Silakan login.');
  }, [params]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (!res.ok) { setError('Email atau password salah'); return; }
    const data = await res.json();
    localStorage.setItem('token', data.access_token);
    localStorage.setItem('role', data.role);
    router.push(data.role === 'admin' ? '/admin/documents' : '/ask');
  };

  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-xl bg-white p-8 shadow">
      <h1 className="text-2xl font-bold">DocAsk — Login</h1>
      {success && <p className="rounded bg-green-50 px-3 py-2 text-sm text-green-600">{success}</p>}
      {error && <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-500">{error}</p>}
      <input className="input" placeholder="Email" type="email" value={form.email}
        onChange={e => setForm({ ...form, email: e.target.value })} required />
      <input className="input" placeholder="Password" type="password" value={form.password}
        onChange={e => setForm({ ...form, password: e.target.value })} required />
      <button className="btn w-full" type="submit">Login</button>
      <p className="text-center text-sm text-gray-500">
        Belum punya akun?{' '}
        <Link href="/register" className="text-blue-600 hover:underline">Daftar</Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <Suspense fallback={<div className="text-gray-400">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
