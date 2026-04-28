'use client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface NavbarProps {
  role?: 'admin' | 'user';
}

export default function Navbar({ role }: NavbarProps) {
  const router = useRouter();

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    router.push('/login');
  };

  return (
    <nav className="flex items-center justify-between border-b bg-white px-6 py-3 shadow-sm">
      <div className="flex items-center gap-6">
        <span className="font-bold text-blue-600">DocAsk</span>
        {role === 'admin' && (
          <>
            <Link href="/admin/documents" className="text-sm text-gray-600 hover:text-blue-600">Documents</Link>
            <Link href="/admin/users" className="text-sm text-gray-600 hover:text-blue-600">Users</Link>
            <Link href="/admin/audit-logs" className="text-sm text-gray-600 hover:text-blue-600">Audit Log</Link>
          </>
        )}
        {role === 'user' && (
          <>
            <Link href="/ask" className="text-sm text-gray-600 hover:text-blue-600">Ask</Link>
            <Link href="/history" className="text-sm text-gray-600 hover:text-blue-600">History</Link>
          </>
        )}
      </div>
      <button onClick={logout} className="text-sm text-red-500 hover:text-red-700">
        Logout
      </button>
    </nav>
  );
}
