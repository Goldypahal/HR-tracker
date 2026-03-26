// src/components/layout/Layout.tsx
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell } from 'lucide-react';
import type { RootState } from '../../store';
import Sidebar from './Sidebar';

interface Props {
  children: React.ReactNode;
  title: string;
  showBack?: boolean;
}

export default function Layout({ children, title, showBack }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const isDark = useSelector((s: RootState) => s.theme.isDark);

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="min-h-screen bg-blue-50 dark:bg-gray-950 transition-colors">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-blue-700 dark:bg-blue-900 text-white px-4 h-14 flex items-center gap-3 shadow-md">
          {showBack ? (
            <button onClick={() => navigate(-1)} className="p-1 rounded-lg hover:bg-white/10">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
          ) : (
            <button onClick={() => setSidebarOpen(true)} className="p-1 rounded-lg hover:bg-white/10">
              <Menu size={22} />
            </button>
          )}
          <span className="flex-1 font-semibold text-base truncate">{title}</span>
          <button onClick={() => navigate('/notifications')} className="p-1 rounded-lg hover:bg-white/10 relative">
            <Bell size={20} />
          </button>
        </header>

        <main className="max-w-2xl mx-auto">{children}</main>
      </div>
    </div>
  );
}
