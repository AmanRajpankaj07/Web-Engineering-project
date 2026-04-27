'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Shield, LogOut, Menu, X, ChevronRight } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

export default function Navbar({ links = [] }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const roleConfig = {
    citizen:  { label: 'Citizen',      color: 'bg-emerald-100 text-emerald-700' },
    agency:   { label: 'Agency',       color: 'bg-blue-100 text-blue-700' },
    dm:       { label: 'DM Official',  color: 'bg-rose-100 text-rose-700' },
  };
  const rc = roleConfig[user?.role] || {};

  return (
    <>
      {/* ── Desktop top navbar ── */}
      <nav className="sticky top-0 z-50 bg-white border-b border-slate-200" style={{ boxShadow: '0 1px 3px rgb(0 0 0 / 0.06)' }}>
        <div className="max-w-7xl mx-auto px-5 h-14 flex items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-rose-500 flex items-center justify-center shadow-brand">
              <Shield size={16} className="text-white" strokeWidth={2.5}/>
            </div>
            <span className="font-bold text-slate-900 text-lg tracking-tight" style={{fontFamily:'Sora,sans-serif'}}>
              ResQNet
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1 flex-1 justify-center">
            {links.map(link => {
              const active = pathname === link.href;
              return (
                <Link key={link.href} href={link.href}
                  className={`nav-link text-sm ${active ? 'active' : ''}`}>
                  {link.icon && <link.icon size={16} strokeWidth={active ? 2.5 : 2}/>}
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* User section */}
          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden md:flex items-center gap-2.5">
                <span className={`badge ${rc.color}`}>{rc.label}</span>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-900 leading-none">{user.name}</p>
                </div>
                <div className="w-8 h-8 rounded-xl bg-rose-500 flex items-center justify-center text-white font-bold text-sm">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
              </div>
            )}
            <button onClick={logout}
              className="btn-ghost btn-sm text-slate-500 hover:text-rose-500"
              title="Logout">
              <LogOut size={16}/>
              <span className="hidden md:inline text-sm">Logout</span>
            </button>
            <button className="md:hidden btn-ghost btn-sm" onClick={() => setMobileOpen(o => !o)}>
              {mobileOpen ? <X size={20}/> : <Menu size={20}/>}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1 animate-fadeUp">
            {user && (
              <div className="flex items-center gap-3 px-3 py-2.5 mb-2 bg-slate-50 rounded-xl">
                <div className="w-9 h-9 rounded-xl bg-rose-500 flex items-center justify-center text-white font-bold">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-slate-900 text-sm">{user.name}</p>
                  <span className={`badge text-xs ${rc.color}`}>{rc.label}</span>
                </div>
              </div>
            )}
            {links.map(link => {
              const active = pathname === link.href;
              return (
                <Link key={link.href} href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`nav-link ${active ? 'active' : ''}`}>
                  {link.icon && <link.icon size={16}/>}
                  {link.label}
                  <ChevronRight size={14} className="ml-auto opacity-40"/>
                </Link>
              );
            })}
          </div>
        )}
      </nav>
    </>
  );
}
