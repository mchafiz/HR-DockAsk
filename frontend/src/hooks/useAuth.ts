'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL;

export function useAuth(requiredRole?: 'admin' | 'user') {
  const router = useRouter();
  const [ready, setReady] = useState(false);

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
        if (requiredRole && data.role !== requiredRole) {
          router.replace(data.role === 'admin' ? '/admin/documents' : '/ask');
          return;
        }
        setReady(true);
      })
      .catch(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        router.replace('/login');
      });
  }, [router, requiredRole]);

  return { ready };
}
