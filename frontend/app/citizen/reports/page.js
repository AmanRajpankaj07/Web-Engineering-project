'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Plus, LayoutDashboard, FileText, Bell, MapPin, Clock, ArrowRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const NAV = [
  { href: '/citizen/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/citizen/report',    label: 'New Report', icon: Plus },
  { href: '/citizen/reports',   label: 'My Reports', icon: FileText },
  { href: '/citizen/alerts',    label: 'Alerts',     icon: Bell },
];

const D_EMOJI = { flood:'🌊',fire:'🔥',earthquake:'🌍',cyclone:'🌀',landslide:'⛰️',accident:'🚗',medical:'🏥',other:'⚠️' };
const STATUS_CFG = {
  pending:     { cls:'status-pending',     label:'Pending' },
  verified:    { cls:'status-verified',    label:'Verified' },
  in_progress: { cls:'status-in_progress', label:'In Progress' },
  resolved:    { cls:'status-resolved',    label:'Resolved' },
  fake:        { cls:'status-fake',        label:'Fake' },
};
const SEV_CFG = {
  critical:{ cls:'sev-critical' }, high:{ cls:'sev-high' },
  medium:  { cls:'sev-medium' },   low: { cls:'sev-low' },
};
const FILTERS = ['all','pending','verified','in_progress','resolved','fake'];

export default function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/reports?limit=100')
      .then(r => setReports(r.data.reports||[]))
      .catch(() => toast.error('Failed to load reports'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter==='all' ? reports : reports.filter(r=>r.status===filter);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar links={NAV}/>
      <main className="max-w-3xl mx-auto px-5 py-7">
        <div className="flex items-center justify-between mb-6 animate-fadeUp">
          <div>
            <h1 className="page-title">My Reports</h1>
            <p className="page-subtitle">{reports.length} total reports submitted</p>
          </div>
          <Link href="/citizen/report" className="btn-primary">
            <Plus size={16}/> New
          </Link>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1.5 mb-5 overflow-x-auto pb-1 animate-fadeUp animate-delay-1">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all capitalize ${
                filter===f
                  ? 'bg-rose-500 text-white shadow-brand'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
              }`}>
              {f==='all'?'All':f.replace('_',' ')}
              <span className={`ml-1.5 text-xs ${filter===f?'text-white/80':'text-slate-400'}`}>
                ({f==='all'?reports.length:reports.filter(r=>r.status===f).length})
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="spinner" style={{width:32,height:32}}></div></div>
        ) : filtered.length===0 ? (
          <div className="card text-center py-14 animate-fadeUp">
            <div className="text-4xl mb-3">📋</div>
            <p className="font-semibold text-slate-700 mb-1">No reports found</p>
            <p className="text-slate-400 text-sm mb-5">Submit your first disaster report</p>
            <Link href="/citizen/report" className="btn-primary inline-flex"><Plus size={16}/> New Report</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((r,i) => {
              const sc = STATUS_CFG[r.status]||STATUS_CFG.pending;
              const sev = SEV_CFG[r.severity]||SEV_CFG.medium;
              return (
                <Link key={r._id} href={`/citizen/reports/${r._id}`}
                  className="card-hover flex items-center gap-4 animate-fadeUp"
                  style={{animationDelay:`${0.04*i}s`}}>
                  <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-2xl shrink-0">
                    {D_EMOJI[r.disasterType]||'⚠️'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 text-sm truncate">{r.title}</p>
                    <p className="text-slate-400 text-xs mt-0.5 line-clamp-1">{r.description}</p>
                    <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                      <span className={sc.cls}>{sc.label}</span>
                      <span className={sev.cls}>{r.severity}</span>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <MapPin size={10}/>{r.location?.city||'—'}
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock size={10}/>{formatDistanceToNow(new Date(r.createdAt),{addSuffix:true})}
                      </span>
                    </div>
                  </div>
                  <ArrowRight size={16} className="text-slate-300 shrink-0"/>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
