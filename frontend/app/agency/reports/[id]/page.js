'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { ArrowLeft, MapPin, Clock, Brain, LayoutDashboard, FileText, Package } from 'lucide-react';
import { format } from 'date-fns';
const NAV=[{href:'/agency/dashboard',label:'Dashboard',icon:LayoutDashboard},{href:'/agency/reports',label:'Reports',icon:FileText},{href:'/agency/resources',label:'Resources',icon:Package},{href:'/agency/ai',label:'AI Tools',icon:Brain}];
const STATUS_CLS={pending:'status-pending',verified:'status-verified',in_progress:'status-in_progress',resolved:'status-resolved',fake:'status-fake'};
export default function AgencyReportDetail(){
  const {id}=useParams();
  const [report,setReport]=useState(null);
  const [loading,setLoading]=useState(true);
  const [updateMsg,setUpdateMsg]=useState('');
  useEffect(()=>{api.get(`/reports/${id}`).then(r=>setReport(r.data.report)).catch(()=>toast.error('Not found')).finally(()=>setLoading(false));}, [id]);
  const updateStatus=async(status)=>{try{const{data}=await api.put(`/reports/${id}/status`,{status});setReport(data.report);toast.success(`Status: ${status.replace('_',' ')}`);}catch{toast.error('Failed');}};
  const addUpdate=async()=>{if(!updateMsg.trim())return;try{const{data}=await api.post(`/reports/${id}/update`,{message:updateMsg});setReport(data.report);setUpdateMsg('');toast.success('Update posted');}catch{toast.error('Failed');}};
  if(loading)return<div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="spinner" style={{width:32,height:32}}></div></div>;
  if(!report)return null;
  const sc=STATUS_CLS[report.status]||'status-pending';
  return(
    <div className="min-h-screen bg-slate-50"><Navbar links={NAV}/>
    <main className="max-w-2xl mx-auto px-5 py-7">
      <Link href="/agency/reports" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 mb-6 transition-colors"><ArrowLeft size={15}/>Back to Reports</Link>
      <div className="card mb-4 animate-fadeUp">
        <div className="flex items-start justify-between mb-4"><h1 className="font-bold text-slate-900 text-xl flex-1 pr-4" style={{fontFamily:'Sora,sans-serif'}}>{report.title}</h1><span className={sc}>{report.status.replace('_',' ')}</span></div>
        <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
          <div className="flex items-center gap-2 text-slate-600"><span className="text-lg">🌊</span><span className="capitalize">{report.disasterType} · {report.severity}</span></div>
          <div className="flex items-center gap-2 text-slate-600"><MapPin size={14} className="text-rose-500"/>{report.location?.city||'—'}</div>
          <div className="flex items-center gap-2 text-slate-500"><Clock size={14}/>{format(new Date(report.createdAt),'dd MMM yyyy, HH:mm')}</div>
          <div className="flex items-center gap-2 text-slate-500">👤 {report.reportedBy?.name}</div>
        </div>
        <div className="bg-slate-50 rounded-xl p-4"><p className="text-slate-700 text-sm leading-relaxed">{report.description}</p></div>
      </div>
      {report.aiAnalysis?.analyzedAt&&(
        <div className={`card mb-4 border-l-4 animate-fadeUp animate-delay-1 ${report.aiAnalysis.isFakeReport?'border-red-400':'border-emerald-400'}`}>
          <p className="font-bold text-slate-900 mb-3" style={{fontFamily:'Sora,sans-serif'}}>🤖 AI Analysis</p>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className={`p-3 rounded-xl border text-center ${report.aiAnalysis.isFakeReport?'bg-red-50 border-red-200':'bg-emerald-50 border-emerald-200'}`}>
              <p className={`font-bold text-sm ${report.aiAnalysis.isFakeReport?'text-red-700':'text-emerald-700'}`}>{report.aiAnalysis.isFakeReport?'🚨 Possibly Fake':'✅ Genuine'}</p>
              <p className="text-xs text-slate-500 mt-0.5">Confidence: {report.aiAnalysis.fakeConfidence}%</p>
            </div>
            <div className="p-3 rounded-xl border bg-blue-50 border-blue-200 text-center">
              <p className="font-bold text-blue-700">{report.aiAnalysis.urgencyScore}/100</p>
              <p className="text-xs text-slate-500 mt-0.5">Urgency Score</p>
            </div>
          </div>
          <p className="text-slate-600 text-sm">{report.aiAnalysis.analysisReason}</p>
          {report.aiAnalysis.suggestedResources?.length>0&&<div className="flex flex-wrap gap-2 mt-3">{report.aiAnalysis.suggestedResources.map((r,i)=><span key={i} className="badge bg-violet-50 text-violet-700 border border-violet-200">{r}</span>)}</div>}
        </div>
      )}
      {report.images?.length>0&&(<div className="card mb-4 animate-fadeUp"><p className="font-bold text-slate-900 mb-3" style={{fontFamily:'Sora,sans-serif'}}>Evidence Photos</p><div className="grid grid-cols-3 gap-2">{report.images.map((img,i)=><img key={i} src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api','')}${img.url}`} className="w-full h-28 object-cover rounded-xl border border-slate-100"/>)}</div></div>)}
      <div className="card mb-4 animate-fadeUp">
        <p className="font-bold text-slate-900 mb-3" style={{fontFamily:'Sora,sans-serif'}}>Update Status</p>
        <div className="flex flex-wrap gap-2">
          {['in_progress','resolved'].map(s=>(
            <button key={s} onClick={()=>updateStatus(s)} className={`btn btn-sm rounded-xl text-sm font-semibold px-4 py-2 capitalize border transition-all ${report.status===s?'bg-rose-500 text-white border-rose-500':'border-slate-200 text-slate-600 hover:border-slate-300 bg-white'}`}>{s.replace('_',' ')}</button>
          ))}
        </div>
      </div>
      <div className="card mb-4 animate-fadeUp">
        <p className="font-bold text-slate-900 mb-3" style={{fontFamily:'Sora,sans-serif'}}>Post Update</p>
        <div className="flex gap-2"><input className="input flex-1 text-sm" placeholder="e.g. Teams deployed, area secured..." value={updateMsg} onChange={e=>setUpdateMsg(e.target.value)}/><button onClick={addUpdate} className="btn-primary btn-sm shrink-0">Post</button></div>
      </div>
      {report.updates?.length>0&&(<div className="card animate-fadeUp"><p className="font-bold text-slate-900 mb-4" style={{fontFamily:'Sora,sans-serif'}}>Activity</p><div className="space-y-3">{[...report.updates].reverse().map((u,i)=><div key={i} className="flex gap-3"><div className="w-2.5 h-2.5 rounded-full bg-rose-400 mt-1.5 shrink-0"></div><div><p className="text-sm text-slate-800">{u.message}</p><p className="text-xs text-slate-400 mt-0.5">{u.updatedBy?.name} · {format(new Date(u.updatedAt),'dd MMM, HH:mm')}</p></div></div>)}</div></div>)}
    </main></div>
  );
}
