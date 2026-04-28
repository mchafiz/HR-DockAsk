'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';

const API = process.env.NEXT_PUBLIC_API_URL;

const ACTION_LABELS: Record<string, { label: string; color: string }> = {
  LOGIN:           { label: 'Login',            color: 'bg-blue-100 text-blue-700' },
  DOCUMENT_UPLOAD: { label: 'Upload Dokumen',   color: 'bg-green-100 text-green-700' },
  DOCUMENT_DELETE: { label: 'Hapus Dokumen',    color: 'bg-red-100 text-red-700' },
  USER_ENABLE:     { label: 'Aktifkan User',    color: 'bg-teal-100 text-teal-700' },
  USER_DISABLE:    { label: 'Nonaktifkan User', color: 'bg-orange-100 text-orange-700' },
  QA_ASK:          { label: 'Tanya AI',         color: 'bg-purple-100 text-purple-700' },
};

function DetailCell({ details }: { details: any }) {
  if (!details) return <span className="text-gray-300">—</span>;
  if (details.fileName) return <span>{details.fileName}</span>;
  if (details.question) return <span className="italic">&ldquo;{details.question}&rdquo;</span>;
  if (details.targetUserEmail) return <span>{details.targetUserEmail}</span>;
  if (details.role) return <span>role: {details.role}</span>;
  return <span className="text-gray-400 text-xs">{JSON.stringify(details)}</span>;
}

export default function AuditLogsPage() {
  const { ready } = useAuth('admin');
  const [logs, setLogs] = useState<any[]>([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    if (!ready) return;
    const token = localStorage.getItem('token');
    fetch(`${API}/admin/audit-logs`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(setLogs)
      .catch(() => null);
  }, [ready]);

  if (!ready) return null;

  const filtered = filter ? logs.filter(l => l.action === filter) : logs;

  return (
    <>
      <Navbar role="admin" />
      <div className="mx-auto max-w-5xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Audit Log</h1>
          <select
            className="input w-48"
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option value="">Semua Aksi</option>
            {Object.entries(ACTION_LABELS).map(([key, { label }]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        <table className="w-full text-sm bg-white rounded-xl shadow overflow-hidden">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Waktu</th>
              <th className="p-3 text-left">User</th>
              <th className="p-3 text-left">Aksi</th>
              <th className="p-3 text-left">Detail</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={4} className="p-4 text-center text-gray-400">Belum ada log</td></tr>
            )}
            {filtered.map(log => {
              const badge = ACTION_LABELS[log.action] ?? { label: log.action, color: 'bg-gray-100 text-gray-600' };
              return (
                <tr key={log.id} className="border-t hover:bg-gray-50">
                  <td className="p-3 text-gray-400 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString('id-ID')}
                  </td>
                  <td className="p-3">{log.userEmail}</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${badge.color}`}>
                      {badge.label}
                    </span>
                  </td>
                  <td className="p-3 text-gray-500">
                    <DetailCell details={log.details} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
