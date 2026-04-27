'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { LayoutDashboard, FileText, Package, Brain, ArrowRight, CheckCircle, Activity, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const NAV = [
  { href:'/agency/dashboard', label:'Dashboard',  icon:LayoutDashboard },
  { href:'/agency/reports',   label:'Reports',    icon:FileText },
  { href:'/agency/resources', label:'Resources',  icon:Package },
  { href:'/agency/ai',        label:'AI Tools',   icon:Brain },
];
const D_EMOJI = { flood:'🌊',fire:'🔥',earthquake:'🌍',cyclone:'🌀',landslide:'⛰️',accident:'🚗',medical:'🏥',other:'⚠️' };

export default function AgencyDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [reports, setReports] = useState([]);
  const [resources, setResources] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push('/auth/login');
    if (!loading && user && user.role !== 'agency') router.push(`/${user.role}/dashboard`);
  }, [user, loading]);

  useEffect(() => {
    if (!user) return;
    Promise.all([api.get('/reports?limit=20'), api.get('/resources')])
      .then(([r, res]) => { setReports(r.data.reports||[]); setResources(res.data.resources||[]); })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setFetching(false));
  }, [user]);

  if (loading||fetching) return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="spinner" style={{width:32,height:32}}></div></div>;

  const assigned = reports.filter(r => r.assignedAgency?._id === user?._id);
  const stats = [
    { label:'Assigned',    val: assigned.length,                                       color:'text-blue-600',    bg:'bg-blue-50',    icon:'📋' },
    { label:'In Progress', val: assigned.filter(r=>r.status==='in_progress').length,    color:'text-violet-600',  bg:'bg-violet-50',  icon:'⚡' },
    { label:'Resolved',    val: assigned.filter(r=>r.status==='resolved').length,       color:'text-emerald-600', bg:'bg-emerald-50', icon:'✅' },
    { label:'Resources',   val: resources.filter(r=>r.status==='available').length,     color:'text-amber-600',   bg:'bg-amber-50',   icon:'📦' },
  ];

  const RESOURCE_STATUS = { available:'bg-emerald-50 text-emerald-700 border-emerald-200', deployed:'bg-blue-50 text-blue-700 border-blue-200', maintenance:'bg-amber-50 text-amber-700 border-amber-200', exhausted:'bg-red-50 text-red-700 border-red-200' };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar links={NAV}/>
      <main className="max-w-6xl mx-auto px-5 py-7">
        <div className="mb-7 animate-fadeUp">
          <h1 className="page-title">{user?.agencyName||user?.name}</h1>
          <p className="page-subtitle capitalize">{user?.agencyType} Agency · Response Dashboard</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-7">
          {stats.map((s,i) => (
            <div key={i} className="card animate-fadeUp" style={{animationDelay:`${0.05*i}s`}}>
              <div className={`w-11 h-11 ${s.bg} rounded-2xl flex items-center justify-center text-xl mb-3`}>{s.icon}</div>
              <p className={`stat-value ${s.color}`}>{s.val}</p>
              <p className="stat-label mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Assigned Reports */}
          <div className="card animate-fadeUp animate-delay-2">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-slate-900" style={{fontFamily:'Sora,sans-serif'}}>Assigned to Me</h2>
              <Link href="/agency/reports" className="btn-ghost btn-sm text-rose-500 hover:bg-rose-50">
                All <ArrowRight size={13}/>
              </Link>
            </div>
            {assigned.length===0 ? (
              <div className="text-center py-10">
                <p className="text-4xl mb-2">📭</p>
                <p className="text-slate-500 text-sm">No reports assigned yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {assigned.slice(0,5).map(r => (
                  <Link key={r._id} href={`/agency/reports/${r._id}`}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                    <span className="text-xl">{D_EMOJI[r.disasterType]||'⚠️'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-rose-600 transition-colors">{r.title}</p>
                      <p className="text-xs text-slate-400">{r.location?.city} · {formatDistanceToNow(new Date(r.createdAt),{addSuffix:true})}</p>
                    </div>
                    <span className={`badge text-xs ${r.severity==='critical'?'sev-critical':r.severity==='high'?'sev-high':'sev-medium'}`}>{r.severity}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Resources */}
          <div className="card animate-fadeUp animate-delay-3">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-slate-900" style={{fontFamily:'Sora,sans-serif'}}>My Resources</h2>
              <Link href="/agency/resources" className="btn-ghost btn-sm text-rose-500 hover:bg-rose-50">
                Manage <ArrowRight size={13}/>
              </Link>
            </div>
            {resources.length===0 ? (
              <div className="text-center py-10">
                <p className="text-4xl mb-2">📦</p>
                <p className="text-slate-500 text-sm mb-3">No resources added</p>
                <Link href="/agency/resources" className="btn-primary btn-sm">Add Resources</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {resources.slice(0,5).map(r => (
                  <div key={r._id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{r.name}</p>
                      <p className="text-xs text-slate-400 capitalize">{r.type.replace('_',' ')} · {r.quantity} {r.unit}</p>
                    </div>
                    <span className={`badge text-xs border ${RESOURCE_STATUS[r.status]||'bg-slate-100 text-slate-500'}`}>{r.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
