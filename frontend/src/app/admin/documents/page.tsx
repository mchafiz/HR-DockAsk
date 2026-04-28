'use client';
import { useEffect, useRef, useState } from 'react';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';

const API = process.env.NEXT_PUBLIC_API_URL;

export default function AdminDocumentsPage() {
  const { ready } = useAuth('admin');
  const [docs, setDocs] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewName, setPreviewName] = useState('');
  const [loadingPreview, setLoadingPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const token = () => localStorage.getItem('token');

  const load = () =>
    fetch(`${API}/admin/documents`, { headers: { Authorization: `Bearer ${token()}` } })
      .then(r => r.json()).then(setDocs).catch(() => null);

  useEffect(() => { if (ready) load(); }, [ready]);

  const upload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.append('file', file);
    await fetch(`${API}/admin/documents`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token()}` },
      body: form,
    });
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
    load();
  };

  const remove = async (id: string) => {
    await fetch(`${API}/admin/documents/${id}`, {
      method: 'DELETE', headers: { Authorization: `Bearer ${token()}` },
    });
    load();
  };

  const openPreview = async (id: string, name: string) => {
    setLoadingPreview(id);
    const res = await fetch(`${API}/admin/documents/${id}/preview`, {
      headers: { Authorization: `Bearer ${token()}` },
    });
    setLoadingPreview(null);
    if (!res.ok) return;
    const { url } = await res.json();
    setPreviewName(name);
    setPreviewUrl(url);
  };

  if (!ready) return null;

  return (
    <>
      <Navbar role="admin" />
      <div className="mx-auto max-w-3xl p-6 space-y-6">
        <h1 className="text-2xl font-bold">Documents</h1>
        <div className="flex gap-3">
          <input ref={fileRef} type="file" accept="application/pdf" className="input flex-1" />
          <button className="btn" onClick={upload} disabled={uploading}>
            {uploading ? 'Uploading…' : 'Upload PDF'}
          </button>
        </div>
        <table className="w-full text-sm bg-white rounded-xl shadow overflow-hidden">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">File</th>
              <th className="p-3 text-left">Uploaded</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {docs.map(d => (
              <tr key={d.id} className="border-t">
                <td className="p-3">{d.originalName}</td>
                <td className="p-3 text-gray-400">{new Date(d.createdAt).toLocaleDateString()}</td>
                <td className="p-3 text-right flex justify-end gap-3">
                  <button
                    onClick={() => openPreview(d.id, d.originalName)}
                    disabled={loadingPreview === d.id}
                    className="text-blue-500 text-xs hover:text-blue-700 disabled:opacity-40"
                  >
                    {loadingPreview === d.id ? 'Loading…' : 'Preview'}
                  </button>
                  <button onClick={() => remove(d.id)} className="text-red-500 text-xs hover:text-red-700">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Preview Modal */}
      {previewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="flex flex-col bg-white rounded-xl shadow-2xl w-[90vw] h-[90vh]">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <span className="font-medium text-sm truncate max-w-lg">{previewName}</span>
              <button
                onClick={() => setPreviewUrl(null)}
                className="text-gray-400 hover:text-gray-700 text-xl leading-none"
              >
                ✕
              </button>
            </div>
            <iframe
              src={previewUrl}
              className="flex-1 w-full rounded-b-xl"
              title={previewName}
            />
          </div>
        </div>
      )}
    </>
  );
}
