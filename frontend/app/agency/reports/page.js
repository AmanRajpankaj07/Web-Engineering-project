'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { LayoutDashboard, FileText, Package, Brain, MapPin, Clock, ArrowRight, ChevronDown } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const NAV = [
  { href:'/agency/dashboard', label:'Dashboard', icon:LayoutDashboard },
  { href:'/agency/reports',   label:'Reports',   icon:FileText },
  { href:'/agency/resources', label:'Resources', icon:Package },
  { href:'/agency/ai',        label:'AI Tools',  icon:Brain },
];
const D_EMOJI = { flood:'🌊',fire:'🔥',earthquake:'🌍',cyclone:'🌀',landslide:'⛰️',accident:'🚗',medical:'🏥',other:'⚠️' };
const STATUS_CLS = { pending:'status-pending', verified:'status-verified', in_progress:'status-in_progress', resolved:'status-resolved', fake:'status-fake' };

export default function AgencyReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    api.get('/reports?limit=100').then(r => setReports(r.data.reports||[])).catch(() => toast.error('Failed')).finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status) => {
    setUpdating(id);
    try {
      await api.put(`/reports/${id}/status`, { status });
      setReports(prev => prev.map(r => r._id===id ? {...r, status} : r));
      toast.success(`Status → ${status.replace('_',' ')}`);
    } catch { toast.error('Failed'); }
    finally { setUpdating(null); }
  };

  const filtered = filter==='all' ? reports : reports.filter(r => r.status===filter);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar links={NAV}/>
      <main className="max-w-5xl mx-auto px-5 py-7">
        <div className="flex items-center justify-between mb-6 animate-fadeUp">
          <div><h1 className="page-title">All Reports</h1><p className="page-subtitle">{filtered.length} reports</p></div>
        </div>
        <div className="flex gap-1.5 mb-5 overflow-x-auto pb-1 animate-fadeUp animate-delay-1">
          {['all','pending','verified','in_progress','resolved'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${filter===f?'bg-rose-500 text-white shadow-brand':'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'}`}>
              {f.replace('_',' ')} ({f==='all'?reports.length:reports.filter(r=>r.status===f).length})
            </button>
          ))}
        </div>
        {loading ? <div className="flex justify-center py-20"><div className="spinner" style={{width:32,height:32}}></div></div> : (
          <div className="space-y-3">
            {filtered.map((r,i) => (
              <div key={r._id} className="card animate-fadeUp" style={{animationDelay:`${0.04*i}s`}}>
                <div className="flex items-start gap-4 mb-3">
                  <span className="text-2xl shrink-0">{D_EMOJI[r.disasterType]||'⚠️'}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <Link href={`/agency/reports/${r._id}`} className="font-bold text-slate-900 hover:text-rose-600 transition-colors text-sm" style={{fontFamily:'Sora,sans-serif'}}>{r.title}</Link>
                      <div className="flex gap-1.5 shrink-0">
                        <span className={`badge text-xs ${r.severity==='critical'?'sev-critical':r.severity==='high'?'sev-high':'sev-medium'}`}>{r.severity}</span>
                        <span className={`${STATUS_CLS[r.status]||'status-pending'} text-xs`}>{r.status.replace('_',' ')}</span>
                      </div>
                    </div>
                    <p className="text-slate-500 text-xs line-clamp-1 mb-1.5">{r.description}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1"><MapPin size={10}/>{r.location?.city||'—'}</span>
                      <span className="flex items-center gap-1"><Clock size={10}/>{formatDistanceToNow(new Date(r.createdAt),{addSuffix:true})}</span>
                      <span>By: {r.reportedBy?.name}</span>
                    </div>
                    {r.aiAnalysis?.analyzedAt && (
                      <div className={`mt-2 inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium ${r.aiAnalysis.isFakeReport?'bg-red-50 text-red-700 border-red-200':'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                        🤖 {r.aiAnalysis.isFakeReport?`Possibly Fake (${r.aiAnalysis.fakeConfidence}%)`:`Genuine · Urgency ${r.aiAnalysis.urgencyScore}/100`}
                      </div>
                    )}
                  </div>
                </div>
                {r.status!=='resolved'&&r.status!=='fake' && (
                  <div className="flex gap-2 pt-3 border-t border-slate-100">
                    <span className="text-xs text-slate-400 self-center font-medium">Quick update:</span>
                    {r.status!=='in_progress' && (
                      <button onClick={() => updateStatus(r._id,'in_progress')} disabled={updating===r._id}
                        className="btn btn-sm bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-100 rounded-lg text-xs px-3 py-1.5">In Progress</button>
                    )}
                    <button onClick={() => updateStatus(r._id,'resolved')} disabled={updating===r._id}
                      className="btn btn-sm bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 rounded-lg text-xs px-3 py-1.5">✅ Resolve</button>
                    <Link href={`/agency/reports/${r._id}`} className="ml-auto btn-ghost btn-sm text-rose-500 hover:bg-rose-50 text-xs">
                      Details <ArrowRight size={12}/>
                    </Link>
                  </div>
                )}
              </div>
            ))}
            {filtered.length===0 && <div className="card text-center py-12 text-slate-400">No reports found</div>}
          </div>
        )}
      </main>
    </div>
  );
}
