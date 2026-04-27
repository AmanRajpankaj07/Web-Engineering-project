'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Plus, LayoutDashboard, FileText, Bell, MapPin, Clock, ArrowRight, AlertTriangle, CheckCircle, Activity } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const NAV = [
  { href: '/citizen/dashboard', label: 'Dashboard',   icon: LayoutDashboard },
  { href: '/citizen/report',    label: 'New Report',  icon: Plus },
  { href: '/citizen/reports',   label: 'My Reports',  icon: FileText },
  { href: '/citizen/alerts',    label: 'Alerts',      icon: Bell },
];

const STATUS_CFG = {
  pending:     { label: 'Pending',     cls: 'status-pending',     icon: Clock },
  verified:    { label: 'Verified',    cls: 'status-verified',    icon: Activity },
  in_progress: { label: 'In Progress', cls: 'status-in_progress', icon: Activity },
  resolved:    { label: 'Resolved',    cls: 'status-resolved',    icon: CheckCircle },
  fake:        { label: 'Fake',        cls: 'status-fake',        icon: AlertTriangle },
};

const D_EMOJI = { flood:'🌊',fire:'🔥',earthquake:'🌍',cyclone:'🌀',landslide:'⛰️',accident:'🚗',medical:'🏥',other:'⚠️' };

export default function CitizenDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [reports, setReports] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push('/auth/login');
    if (!loading && user && user.role !== 'citizen') router.push(`/${user.role}/dashboard`);
  }, [user, loading]);

  useEffect(() => {
    if (!user) return;
    Promise.all([api.get('/reports?limit=10'), api.get('/alerts')])
      .then(([r, a]) => { setReports(r.data.reports || []); setAlerts((a.data.alerts || []).slice(0,3)); })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setFetching(false));
  }, [user]);

  const stats = [
    { label: 'Total',       val: reports.length,                                   color: 'text-slate-800', bg: 'bg-slate-50' },
    { label: 'Pending',     val: reports.filter(r=>r.status==='pending').length,    color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'In Progress', val: reports.filter(r=>r.status==='in_progress').length,color: 'text-violet-600',bg: 'bg-violet-50' },
    { label: 'Resolved',    val: reports.filter(r=>r.status==='resolved').length,   color: 'text-emerald-600',bg:'bg-emerald-50' },
  ];

  if (loading || fetching) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="spinner" style={{width:32,height:32}}></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar links={NAV}/>
      <main className="max-w-5xl mx-auto px-5 py-7">

        {/* Header */}
        <div className="flex items-start justify-between mb-7">
          <div className="animate-fadeUp">
            <h1 className="page-title">Hello, {user?.name?.split(' ')[0]} 👋</h1>
            <p className="page-subtitle">Stay safe. Your reports help save lives.</p>
          </div>
          <Link href="/citizen/report" className="btn-primary animate-fadeUp">
            <Plus size={17} strokeWidth={2.5}/> Report Disaster
          </Link>
        </div>

        {/* Active Alerts */}
        {alerts.length > 0 && (
          <div className="space-y-2.5 mb-7 animate-fadeUp animate-delay-1">
            {alerts.map(a => (
              <div key={a._id} className={`flex items-start gap-3 px-4 py-3 rounded-2xl border ${
                a.type==='emergency' ? 'bg-red-50 border-red-200' :
                a.type==='warning'   ? 'bg-amber-50 border-amber-200' :
                a.type==='evacuation'? 'bg-orange-50 border-orange-200' :
                                       'bg-blue-50 border-blue-200'}`}>
                <span className="text-xl shrink-0 mt-0.5">
                  {a.type==='emergency'?'🚨':a.type==='warning'?'⚠️':a.type==='evacuation'?'🏃':'ℹ️'}
                </span>
                <div>
                  <p className="font-semibold text-sm text-slate-900">{a.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{a.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-7">
          {stats.map((s,i) => (
            <div key={i} className={`card animate-fadeUp`} style={{animationDelay:`${0.05*i}s`}}>
              <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>
                <span className={`stat-value text-xl ${s.color}`}>{s.val}</span>
              </div>
              <p className="stat-label">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Recent Reports */}
        <div className="card animate-fadeUp animate-delay-2">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-slate-900 text-lg" style={{fontFamily:'Sora,sans-serif'}}>Recent Reports</h2>
            <Link href="/citizen/reports" className="btn-ghost btn-sm text-rose-500 hover:bg-rose-50">
              View all <ArrowRight size={14}/>
            </Link>
          </div>

          {reports.length === 0 ? (
            <div className="text-center py-14">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl">📋</div>
              <p className="font-semibold text-slate-700 mb-1">No reports yet</p>
              <p className="text-slate-400 text-sm mb-5">Submit your first disaster report</p>
              <Link href="/citizen/report" className="btn-primary">
                <Plus size={16}/> New Report
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {reports.map(r => {
                const sc = STATUS_CFG[r.status] || STATUS_CFG.pending;
                return (
                  <Link key={r._id} href={`/citizen/reports/${r._id}`}
                    className="flex items-center gap-4 p-3.5 rounded-xl hover:bg-slate-50 transition-colors group">
                    <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-xl shrink-0">
                      {D_EMOJI[r.disasterType]||'⚠️'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 text-sm truncate group-hover:text-rose-600 transition-colors">
                        {r.title}
                      </p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <MapPin size={10}/>{r.location?.city||r.location?.address||'—'}
                        </span>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock size={10}/>{formatDistanceToNow(new Date(r.createdAt),{addSuffix:true})}
                        </span>
                      </div>
                    </div>
                    <span className={sc.cls}>{sc.label}</span>
                    <ArrowRight size={14} className="text-slate-300 group-hover:text-rose-400 transition-colors shrink-0"/>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
