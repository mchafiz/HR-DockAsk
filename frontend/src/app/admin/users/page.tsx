'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';

const API = process.env.NEXT_PUBLIC_API_URL;

export default function AdminUsersPage() {
  const { ready } = useAuth('admin');
  const [users, setUsers] = useState<any[]>([]);
  const token = () => localStorage.getItem('token');

  const load = () =>
    fetch(`${API}/admin/users`, { headers: { Authorization: `Bearer ${token()}` } })
      .then(r => r.json()).then(setUsers).catch(() => null);

  useEffect(() => { if (ready) load(); }, [ready]);

  const toggleStatus = async (id: string, current: boolean) => {
    await fetch(`${API}/admin/users/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
      body: JSON.stringify({ isActive: !current }),
    });
    load();
  };

  if (!ready) return null;

  return (
    <>
    <Navbar role="admin" />
    <div className="mx-auto max-w-3xl p-6 space-y-6">
      <h1 className="text-2xl font-bold">Users</h1>
      <table className="w-full text-sm bg-white rounded-xl shadow overflow-hidden">
        <thead className="bg-gray-100">
          <tr><th className="p-3 text-left">Name</th><th className="p-3 text-left">Email</th><th className="p-3">Status</th><th /></tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id} className="border-t">
              <td className="p-3">{u.name}</td>
              <td className="p-3 text-gray-400">{u.email}</td>
              <td className="p-3 text-center">
                <span className={`px-2 py-0.5 rounded-full text-xs ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                  {u.isActive ? 'Active' : 'Disabled'}
                </span>
              </td>
              <td className="p-3 text-right">
                <button onClick={() => toggleStatus(u.id, u.isActive)} className="text-xs text-blue-500">
                  {u.isActive ? 'Disable' : 'Enable'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
}
