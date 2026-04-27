'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { LayoutDashboard, FileText, Package, Bell, Users, Brain, MapPin, Clock, ArrowRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
const NAV=[{href:'/dm/dashboard',label:'Dashboard',icon:LayoutDashboard},{href:'/dm/reports',label:'Reports',icon:FileText},{href:'/dm/alerts',label:'Alerts',icon:Bell},{href:'/dm/users',label:'Users',icon:Users},{href:'/dm/resources',label:'Resources',icon:Package},{href:'/dm/ai',label:'AI Center',icon:Brain}];
const D_EMOJI={flood:'🌊',fire:'🔥',earthquake:'🌍',cyclone:'🌀',landslide:'⛰️',accident:'🚗',medical:'🏥',other:'⚠️'};
const STATUS_CLS={pending:'status-pending',verified:'status-verified',in_progress:'status-in_progress',resolved:'status-resolved',fake:'status-fake'};
export default function DMReportsPage(){
  const [reports,setReports]=useState([]);
  const [agencies,setAgencies]=useState([]);
  const [loading,setLoading]=useState(true);
  const [filter,setFilter]=useState('all');
  const [sevFilter,setSevFilter]=useState('all');
  const [assignModal,setAssignModal]=useState(null);
  const [selAgency,setSelAgency]=useState('');
  const [analyzing,setAnalyzing]=useState(null);
  const [assigning,setAssigning]=useState(false);
  useEffect(()=>{Promise.all([api.get('/reports?limit=200'),api.get('/users/agencies')]).then(([r,a])=>{setReports(r.data.reports||[]);setAgencies(a.data.agencies||[]);}).catch(()=>toast.error('Failed')).finally(()=>setLoading(false));}, []);
  const updateStatus=async(id,status)=>{try{await api.put(`/reports/${id}/status`,{status});setReports(p=>p.map(r=>r._id===id?{...r,status}:r));toast.success(`→ ${status.replace('_',' ')}`);}catch{toast.error('Failed');}};
  const assignAgency=async()=>{if(!selAgency){toast.error('Select agency');return;}setAssigning(true);try{await api.put(`/reports/${assignModal}/assign`,{agencyId:selAgency});setReports(p=>p.map(r=>r._id===assignModal?{...r,status:'in_progress'}:r));toast.success('Assigned!');setAssignModal(null);setSelAgency('');}catch{toast.error('Failed');}finally{setAssigning(false);}};
  const analyzeAI=async(id)=>{setAnalyzing(id);try{const{data}=await api.post(`/ai/analyze/${id}`);setReports(p=>p.map(r=>r._id===id?{...r,aiAnalysis:data.analysis}:r));toast.success('AI done!');}catch{toast.error('Failed');}finally{setAnalyzing(null);}};
  let filtered=reports;
  if(filter!=='all')filtered=filtered.filter(r=>r.status===filter);
  if(sevFilter!=='all')filtered=filtered.filter(r=>r.severity===sevFilter);
  return(
    <div className="min-h-screen bg-slate-50"><Navbar links={NAV}/>
    <main className="max-w-7xl mx-auto px-5 py-7">
      <div className="flex items-center justify-between mb-6 animate-fadeUp">
        <div><h1 className="page-title">All Reports</h1><p className="page-subtitle">{filtered.length} of {reports.length} reports</p></div>
      </div>
      <div className="flex flex-wrap gap-2 mb-5 animate-fadeUp animate-delay-1">
        <div className="flex gap-1 p-1 bg-white border border-slate-200 rounded-xl">
          {['all','pending','verified','in_progress','resolved','fake'].map(f=>(
            <button key={f} onClick={()=>setFilter(f)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${filter===f?'bg-rose-500 text-white':'text-slate-500 hover:text-slate-900'}`}>{f.replace('_',' ')}</button>
          ))}
        </div>
        <div className="flex gap-1 p-1 bg-white border border-slate-200 rounded-xl">
          {['all','low','medium','high','critical'].map(s=>(
            <button key={s} onClick={()=>setSevFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${sevFilter===s?'bg-rose-500 text-white':'text-slate-500 hover:text-slate-900'}`}>{s}</button>
          ))}
        </div>
      </div>
      {loading?<div className="flex justify-center py-20"><div className="spinner" style={{width:32,height:32}}></div></div>:(
        <div className="space-y-3">
          {filtered.map((r,i)=>(
            <div key={r._id} className="card hover:shadow-card-md transition-all animate-fadeUp" style={{animationDelay:`${0.03*i}s`}}>
              <div className="flex items-start gap-4 mb-3">
                <span className="text-2xl shrink-0">{D_EMOJI[r.disasterType]||'⚠️'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <Link href={`/dm/reports/${r._id}`} className="font-bold text-slate-900 hover:text-rose-600 transition-colors text-sm" style={{fontFamily:'Sora,sans-serif'}}>{r.title}</Link>
                    <div className="flex gap-1.5 shrink-0">
                      <span className={`badge text-xs ${r.severity==='critical'?'sev-critical':r.severity==='high'?'sev-high':r.severity==='medium'?'sev-medium':'sev-low'}`}>{r.severity}</span>
                      <span className={`${STATUS_CLS[r.status]||'status-pending'}`}>{r.status.replace('_',' ')}</span>
                    </div>
                  </div>
                  <p className="text-slate-400 text-xs line-clamp-1 mb-2">{r.description}</p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><MapPin size={10}/>{r.location?.city||'—'}</span>
                    <span className="flex items-center gap-1"><Clock size={10}/>{formatDistanceToNow(new Date(r.createdAt),{addSuffix:true})}</span>
                    <span>By: {r.reportedBy?.name}</span>
                    {r.assignedAgency&&<span className="text-blue-600 font-medium">→ {r.assignedAgency.agencyName||r.assignedAgency.name}</span>}
                  </div>
                  {r.aiAnalysis?.analyzedAt&&(
                    <div className={`mt-2 inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-semibold ${r.aiAnalysis.isFakeReport?'bg-red-50 text-red-700 border-red-200':'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                      🤖 {r.aiAnalysis.isFakeReport?`Possibly Fake (${r.aiAnalysis.fakeConfidence}%)`:`Genuine · Urgency ${r.aiAnalysis.urgencyScore}/100`}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                <button onClick={()=>analyzeAI(r._id)} disabled={analyzing===r._id} className="btn btn-sm bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-100 rounded-xl text-xs px-3 py-1.5 font-semibold">
                  {analyzing===r._id?<span className="spinner" style={{width:12,height:12,borderTopColor:'#7c3aed'}}></span>:'🤖'} AI Analyze
                </button>
                <button onClick={()=>{setAssignModal(r._id);setSelAgency('');}} className="btn btn-sm bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 rounded-xl text-xs px-3 py-1.5 font-semibold">👥 Assign Agency</button>
                {r.status==='pending'&&<button onClick={()=>updateStatus(r._id,'verified')} className="btn btn-sm bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 rounded-xl text-xs px-3 py-1.5 font-semibold">✓ Verify</button>}
                {r.status!=='resolved'&&r.status!=='fake'&&<button onClick={()=>updateStatus(r._id,'resolved')} className="btn btn-sm bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 rounded-xl text-xs px-3 py-1.5 font-semibold">✅ Resolve</button>}
                <button onClick={()=>updateStatus(r._id,'fake')} className="btn btn-sm bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200 rounded-xl text-xs px-3 py-1.5 font-semibold">🚫 Fake</button>
                <Link href={`/dm/reports/${r._id}`} className="ml-auto btn-ghost btn-sm text-rose-500 hover:bg-rose-50 text-xs rounded-xl">Details <ArrowRight size={12}/></Link>
              </div>
            </div>
          ))}
          {filtered.length===0&&<div className="card text-center py-12 text-slate-400">No reports found</div>}
        </div>
      )}
    </main>
    {assignModal&&(
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={()=>setAssignModal(null)}>
        <div className="card w-full max-w-md shadow-card-lg animate-fadeUp" onClick={e=>e.stopPropagation()}>
          <h3 className="font-bold text-slate-900 mb-4" style={{fontFamily:'Sora,sans-serif'}}>Assign to Agency</h3>
          <select className="select mb-4" value={selAgency} onChange={e=>setSelAgency(e.target.value)}>
            <option value="">Select agency...</option>
            {agencies.map(a=><option key={a._id} value={a._id}>{a.agencyName||a.name} ({a.agencyType})</option>)}
          </select>
          <div className="flex gap-3">
            <button onClick={assignAgency} disabled={assigning} className="btn-primary flex-1 justify-center">{assigning?<span className="spinner" style={{borderTopColor:'white'}}></span>:'Assign'}</button>
            <button onClick={()=>setAssignModal(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
          </div>
        </div>
      </div>
    )}
    </div>
  );
}
