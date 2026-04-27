'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { ArrowLeft, MapPin, Clock, CheckCircle, AlertTriangle, User, Plus, LayoutDashboard, FileText, Bell } from 'lucide-react';
import { format } from 'date-fns';

const NAV = [
  { href: '/citizen/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/citizen/report',    label: 'New Report', icon: Plus },
  { href: '/citizen/reports',   label: 'My Reports', icon: FileText },
  { href: '/citizen/alerts',    label: 'Alerts',     icon: Bell },
];
const STATUS_CFG = {
  pending:    { cls:'status-pending',     label:'Pending' },
  verified:   { cls:'status-verified',    label:'Verified' },
  in_progress:{ cls:'status-in_progress', label:'In Progress' },
  resolved:   { cls:'status-resolved',    label:'Resolved' },
  fake:       { cls:'status-fake',        label:'Fake' },
};
const SEV_CFG = { critical:'sev-critical', high:'sev-high', medium:'sev-medium', low:'sev-low' };

export default function CitizenReportDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/reports/${id}`)
      .then(r => setReport(r.data.report))
      .catch(() => { toast.error('Report not found'); router.push('/citizen/reports'); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="spinner" style={{width:32,height:32}}></div></div>;
  if (!report) return null;

  const sc = STATUS_CFG[report.status]||STATUS_CFG.pending;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar links={NAV}/>
      <main className="max-w-2xl mx-auto px-5 py-7">
        <Link href="/citizen/reports"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 mb-6 transition-colors animate-fadeUp">
          <ArrowLeft size={15}/> Back to My Reports
        </Link>

        {/* AI Analysis banner */}
        {report.aiAnalysis?.analyzedAt && (
          <div className={`mb-4 flex items-start gap-3 p-4 rounded-2xl border animate-fadeUp ${
            report.aiAnalysis.isFakeReport
              ? 'bg-red-50 border-red-200'
              : 'bg-emerald-50 border-emerald-200'
          }`}>
            <span className="text-2xl shrink-0">{report.aiAnalysis.isFakeReport?'🚨':'✅'}</span>
            <div>
              <p className="font-bold text-sm" style={{fontFamily:'Sora,sans-serif'}}>
                AI Analysis: {report.aiAnalysis.isFakeReport ? 'Potential Fake Report' : 'Report Verified Genuine'}
              </p>
              <p className="text-sm opacity-80 mt-0.5">{report.aiAnalysis.analysisReason}</p>
              <p className="text-xs opacity-60 mt-1">Urgency Score: {report.aiAnalysis.urgencyScore}/100</p>
            </div>
          </div>
        )}

        {/* Main card */}
        <div className="card mb-4 animate-fadeUp animate-delay-1">
          <div className="flex items-start justify-between mb-4">
            <h1 className="font-bold text-slate-900 text-xl flex-1 pr-4" style={{fontFamily:'Sora,sans-serif'}}>
              {report.title}
            </h1>
            <span className={sc.cls}>{sc.label}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            {[
              { icon:'🌊', label: `${report.disasterType} · ${report.severity}` },
              { icon:<MapPin size={14} className="text-rose-500"/>, label: report.location?.city||report.location?.address||'—' },
              { icon:<Clock size={14} className="text-slate-400"/>, label: format(new Date(report.createdAt),'dd MMM yyyy, HH:mm') },
              { icon:<User size={14} className="text-slate-400"/>, label: report.assignedAgency ? (report.assignedAgency.agencyName||report.assignedAgency.name) : 'Not yet assigned' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-slate-600">
                <span className="shrink-0">{item.icon}</span>
                <span className="capitalize truncate">{item.label}</span>
              </div>
            ))}
          </div>

          <div className="bg-slate-50 rounded-xl p-4 mb-4">
            <p className="text-slate-700 leading-relaxed text-sm">{report.description}</p>
          </div>

          <p className="text-xs text-slate-400">
            📍 {report.location?.address}, {report.location?.city}, {report.location?.state} {report.location?.pincode}
          </p>
        </div>

        {/* Severity badge */}
        <div className={`inline-flex items-center gap-1.5 mb-4 ${SEV_CFG[report.severity]}`}>
          <AlertTriangle size={12}/> {report.severity} severity
        </div>

        {/* Photos */}
        {report.images?.length > 0 && (
          <div className="card mb-4 animate-fadeUp animate-delay-2">
            <h3 className="font-bold text-slate-900 mb-3" style={{fontFamily:'Sora,sans-serif'}}>Attached Photos</h3>
            <div className="grid grid-cols-3 gap-2">
              {report.images.map((img,i) => (
                <img key={i} src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api','')}${img.url}`}
                  className="w-full h-28 object-cover rounded-xl border border-slate-100" alt="evidence"/>
              ))}
            </div>
          </div>
        )}

        {/* DM Notes */}
        {report.dmNotes && (
          <div className="card mb-4 border-l-4 border-blue-400 animate-fadeUp">
            <p className="text-xs font-semibold text-blue-600 mb-1 uppercase tracking-wide">Official Notes</p>
            <p className="text-slate-700 text-sm">{report.dmNotes}</p>
          </div>
        )}

        {/* Suggested Resources */}
        {report.aiAnalysis?.suggestedResources?.length > 0 && (
          <div className="card mb-4 animate-fadeUp">
            <p className="font-bold text-slate-900 mb-3" style={{fontFamily:'Sora,sans-serif'}}>AI Recommended Resources</p>
            <div className="flex flex-wrap gap-2">
              {report.aiAnalysis.suggestedResources.map((r,i) => (
                <span key={i} className="badge bg-violet-50 text-violet-700 border border-violet-200">{r}</span>
              ))}
            </div>
          </div>
        )}

        {/* Timeline */}
        {report.updates?.length > 0 && (
          <div className="card animate-fadeUp">
            <p className="font-bold text-slate-900 mb-4" style={{fontFamily:'Sora,sans-serif'}}>Activity Timeline</p>
            <div className="space-y-4">
              {[...report.updates].reverse().map((u,i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-400 mt-1 shrink-0"></div>
                    {i < report.updates.length-1 && <div className="w-px flex-1 bg-slate-200 mt-1"></div>}
                  </div>
                  <div className="pb-4">
                    <p className="text-sm text-slate-800 font-medium">{u.message}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {u.updatedBy?.name} · {format(new Date(u.updatedAt),'dd MMM, HH:mm')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
