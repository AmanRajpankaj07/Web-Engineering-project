'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { ArrowLeft, MapPin, Clock, Brain, CheckCircle, Users, LayoutDashboard, FileText, Bell, Package } from 'lucide-react';
import { format } from 'date-fns';
const NAV=[{href:'/dm/dashboard',label:'Dashboard',icon:LayoutDashboard},{href:'/dm/reports',label:'Reports',icon:FileText},{href:'/dm/alerts',label:'Alerts',icon:Bell},{href:'/dm/users',label:'Users',icon:Users},{href:'/dm/resources',label:'Resources',icon:Package},{href:'/dm/ai',label:'AI Center',icon:Brain}];
const STATUS_CLS={pending:'status-pending',verified:'status-verified',in_progress:'status-in_progress',resolved:'status-resolved',fake:'status-fake'};
export default function DMReportDetail(){
  const {id}=useParams();
  const [report,setReport]=useState(null);
  const [agencies,setAgencies]=useState([]);
  const [loading,setLoading]=useState(true);
  const [dmNotes,setDmNotes]=useState('');
  const [selAgency,setSelAgency]=useState('');
  const [updateMsg,setUpdateMsg]=useState('');
  const [saving,setSaving]=useState(false);
  const [analyzing,setAnalyzing]=useState(false);
  useEffect(()=>{Promise.all([api.get(`/reports/${id}`),api.get('/users/agencies')]).then(([r,a])=>{setReport(r.data.report);setDmNotes(r.data.report.dmNotes||'');setAgencies(a.data.agencies||[]);}).catch(()=>toast.error('Failed')).finally(()=>setLoading(false));}, [id]);
  const updateStatus=async(status)=>{try{const{data}=await api.put(`/reports/${id}/status`,{status,dmNotes});setReport(data.report);toast.success(`Status → ${status.replace('_',' ')}`);}catch{toast.error('Failed');}};
  const assignAgency=async()=>{if(!selAgency)return toast.error('Select agency');try{const{data}=await api.put(`/reports/${id}/assign`,{agencyId:selAgency});setReport(p=>({...p,assignedAgency:data.report.assignedAgency,status:'in_progress'}));toast.success('Assigned!');}catch{toast.error('Failed');}};
  const addUpdate=async()=>{if(!updateMsg.trim())return;try{const{data}=await api.post(`/reports/${id}/update`,{message:updateMsg});setReport(data.report);setUpdateMsg('');toast.success('Update added');}catch{toast.error('Failed');}};
  const analyzeAI=async()=>{setAnalyzing(true);try{const{data}=await api.post(`/ai/analyze/${id}`);setReport(p=>({...p,aiAnalysis:data.analysis}));toast.success('AI analysis done!');}catch{toast.error('Failed');}finally{setAnalyzing(false);}};
  const saveDMNotes=async()=>{setSaving(true);try{await api.put(`/reports/${id}/status`,{status:report.status,dmNotes});toast.success('Notes saved');}catch{toast.error('Failed');}finally{setSaving(false);}};
  if(loading)return<div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="spinner" style={{width:32,height:32}}></div></div>;
  if(!report)return null;
  const sc=STATUS_CLS[report.status]||'status-pending';
  return(
    <div className="min-h-screen bg-slate-50"><Navbar links={NAV}/>
    <main className="max-w-3xl mx-auto px-5 py-7">
      <Link href="/dm/reports" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 mb-6 transition-colors animate-fadeUp"><ArrowLeft size={15}/>Back to Reports</Link>
      <div className="card mb-4 animate-fadeUp">
        <div className="flex items-start justify-between mb-4"><h1 className="font-bold text-slate-900 text-xl flex-1 pr-4" style={{fontFamily:'Sora,sans-serif'}}>{report.title}</h1><span className={sc}>{report.status.replace('_',' ')}</span></div>
        <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
          <div className="flex items-center gap-2 text-slate-600"><span className="text-lg">🌊</span><span className="capitalize">{report.disasterType} · {report.severity}</span></div>
          <div className="flex items-center gap-2 text-slate-600"><MapPin size={14} className="text-rose-500"/>{report.location?.city||'—'}</div>
          <div className="flex items-center gap-2 text-slate-500"><Clock size={14}/>{format(new Date(report.createdAt),'dd MMM yyyy, HH:mm')}</div>
          <div className="flex items-center gap-2 text-slate-500">👤 {report.reportedBy?.name} · {report.reportedBy?.phone||report.reportedBy?.email}</div>
        </div>
        <div className="bg-slate-50 rounded-xl p-4 mb-3"><p className="text-slate-700 text-sm leading-relaxed">{report.description}</p></div>
        <p className="text-xs text-slate-400">📍 {report.location?.address}, {report.location?.city}, {report.location?.state} {report.location?.pincode}</p>
      </div>
      <div className="card mb-4 animate-fadeUp animate-delay-1">
        <div className="flex items-center justify-between mb-3"><p className="font-bold text-slate-900" style={{fontFamily:'Sora,sans-serif'}}>AI Analysis (Gemini)</p>
          <button onClick={analyzeAI} disabled={analyzing} className="btn-primary btn-sm">{analyzing?<span className="spinner" style={{borderTopColor:'white',width:14,height:14}}></span>:<Brain size={14}/>}{analyzing?'Analyzing...':'Run AI'}</button>
        </div>
        {report.aiAnalysis?.analyzedAt?(
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className={`p-3 rounded-xl border text-center ${report.aiAnalysis.isFakeReport?'bg-red-50 border-red-200':'bg-emerald-50 border-emerald-200'}`}>
                <p className={`font-bold ${report.aiAnalysis.isFakeReport?'text-red-700':'text-emerald-700'}`}>{report.aiAnalysis.isFakeReport?'🚨 Possibly Fake':'✅ Genuine'}</p>
                <p className="text-xs text-slate-500 mt-0.5">Conf: {report.aiAnalysis.fakeConfidence}%</p>
              </div>
              <div className="p-3 rounded-xl border bg-blue-50 border-blue-200 text-center">
                <p className="font-bold text-blue-700 text-xl" style={{fontFamily:'Sora,sans-serif'}}>{report.aiAnalysis.urgencyScore}</p>
                <p className="text-xs text-slate-500">Urgency /100</p>
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3"><p className="text-xs font-semibold text-slate-400 mb-1">Reasoning</p><p className="text-sm text-slate-700">{report.aiAnalysis.analysisReason}</p></div>
            {report.aiAnalysis.suggestedResources?.length>0&&<div className="flex flex-wrap gap-2">{report.aiAnalysis.suggestedResources.map((r,i)=><span key={i} className="badge bg-violet-50 text-violet-700 border border-violet-200">{r}</span>)}</div>}
          </div>
        ):<p className="text-slate-400 text-sm">Click "Run AI" to analyze this report.</p>}
      </div>
      {report.images?.length>0&&(<div className="card mb-4 animate-fadeUp"><p className="font-bold text-slate-900 mb-3" style={{fontFamily:'Sora,sans-serif'}}>Evidence Photos</p><div className="grid grid-cols-3 gap-2">{report.images.map((img,i)=><img key={i} src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api','')}${img.url}`} className="w-full h-28 object-cover rounded-xl border border-slate-100"/>)}</div></div>)}
      <div className="card mb-4 animate-fadeUp">
        <p className="font-bold text-slate-900 mb-3" style={{fontFamily:'Sora,sans-serif'}}>Assign to Agency</p>
        {report.assignedAgency&&<div className="mb-3 px-4 py-2.5 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-700 font-medium">Currently: {report.assignedAgency.agencyName||report.assignedAgency.name}</div>}
        <div className="flex gap-3"><select className="select flex-1" value={selAgency} onChange={e=>setSelAgency(e.target.value)}><option value="">Select agency...</option>{agencies.map(a=><option key={a._id} value={a._id}>{a.agencyName||a.name} ({a.agencyType})</option>)}</select><button onClick={assignAgency} className="btn-primary shrink-0"><Users size={15}/>Assign</button></div>
      </div>
      <div className="card mb-4 animate-fadeUp">
        <p className="font-bold text-slate-900 mb-3" style={{fontFamily:'Sora,sans-serif'}}>Status Control</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {['pending','verified','in_progress','resolved','fake'].map(s=>(
            <button key={s} onClick={()=>updateStatus(s)} className={`btn btn-sm capitalize rounded-xl px-4 py-2 text-sm font-semibold border transition-all ${report.status===s?'bg-rose-500 text-white border-rose-500':s==='resolved'?'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100':s==='fake'?'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200':'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}>{s.replace('_',' ')}</button>
          ))}
        </div>
        <label className="label">DM Notes</label>
        <textarea className="input min-h-[80px] resize-y mb-2" placeholder="Internal notes, observations, decisions..." value={dmNotes} onChange={e=>setDmNotes(e.target.value)}/>
        <button onClick={saveDMNotes} disabled={saving} className="btn-secondary btn-sm">{saving?'Saving...':<><CheckCircle size={14}/>Save Notes</>}</button>
      </div>
      <div className="card mb-4 animate-fadeUp">
        <p className="font-bold text-slate-900 mb-3" style={{fontFamily:'Sora,sans-serif'}}>Add Update</p>
        <div className="flex gap-2"><input className="input flex-1 text-sm" placeholder="Add a status update..." value={updateMsg} onChange={e=>setUpdateMsg(e.target.value)}/><button onClick={addUpdate} className="btn-primary shrink-0">Post</button></div>
      </div>
      {report.updates?.length>0&&(
        <div className="card animate-fadeUp">
          <p className="font-bold text-slate-900 mb-4" style={{fontFamily:'Sora,sans-serif'}}>Activity Timeline</p>
          <div className="space-y-3">{[...report.updates].reverse().map((u,i)=>(
            <div key={i} className="flex gap-3">
              <div className="flex flex-col items-center"><div className="w-2.5 h-2.5 rounded-full bg-rose-400 mt-1 shrink-0"></div>{i<report.updates.length-1&&<div className="w-px flex-1 bg-slate-200 mt-1"></div>}</div>
              <div className="pb-3"><p className="text-sm text-slate-800 font-medium">{u.message}</p><p className="text-xs text-slate-400 mt-0.5">{u.updatedBy?.name} · {format(new Date(u.updatedAt),'dd MMM, HH:mm')}</p></div>
            </div>
          ))}</div>
        </div>
      )}
    </main></div>
  );
}
