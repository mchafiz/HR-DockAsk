'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL;

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { router.replace('/login'); return; }

    fetch(`${API}/auth/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => {
        localStorage.setItem('role', data.role);
        router.replace(data.role === 'admin' ? '/admin/documents' : '/ask');
      })
      .catch(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        router.replace('/login');
      });
  }, [router]);
  return null;
}
