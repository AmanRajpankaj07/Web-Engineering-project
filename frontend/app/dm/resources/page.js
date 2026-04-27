'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { LayoutDashboard, FileText, Package, Bell, Users, Brain } from 'lucide-react';
const NAV=[{href:'/dm/dashboard',label:'Dashboard',icon:LayoutDashboard},{href:'/dm/reports',label:'Reports',icon:FileText},{href:'/dm/alerts',label:'Alerts',icon:Bell},{href:'/dm/users',label:'Users',icon:Users},{href:'/dm/resources',label:'Resources',icon:Package},{href:'/dm/ai',label:'AI Center',icon:Brain}];
const T_ICONS={vehicle:'🚗',medical:'🏥',food:'🍱',shelter:'🏠',rescue_team:'🦺',equipment:'⚙️',manpower:'👥',other:'📦'};
const S_CLS={available:'bg-emerald-50 text-emerald-700 border-emerald-200',deployed:'bg-blue-50 text-blue-700 border-blue-200',maintenance:'bg-amber-50 text-amber-700 border-amber-200',exhausted:'bg-red-50 text-red-700 border-red-200'};
export default function DMResourcesPage(){
  const [resources,setResources]=useState([]);
  const [loading,setLoading]=useState(true);
  const [typeFilter,setTypeFilter]=useState('all');
  const [statusFilter,setStatusFilter]=useState('all');
  useEffect(()=>{api.get('/resources').then(r=>setResources(r.data.resources||[])).catch(()=>toast.error('Failed')).finally(()=>setLoading(false));}, []);
  const filtered=resources.filter(r=>(typeFilter==='all'||r.type===typeFilter)&&(statusFilter==='all'||r.status===statusFilter));
  const summary=resources.reduce((a,r)=>{a[r.status]=(a[r.status]||0)+1;return a;},{});
  return(
    <div className="min-h-screen bg-slate-50"><Navbar links={NAV}/>
    <main className="max-w-6xl mx-auto px-5 py-7">
      <div className="mb-6 animate-fadeUp"><h1 className="page-title">Resource Overview</h1><p className="page-subtitle">{resources.length} total resources across all agencies</p></div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[{l:'Total',v:resources.length,c:'text-slate-800',bg:'bg-slate-100',e:'📊'},{l:'Available',v:summary.available||0,c:'text-emerald-700',bg:'bg-emerald-50',e:'✅'},{l:'Deployed',v:summary.deployed||0,c:'text-blue-700',bg:'bg-blue-50',e:'🚀'},{l:'Exhausted',v:summary.exhausted||0,c:'text-red-700',bg:'bg-red-50',e:'⚠️'}].map((s,i)=>(
          <div key={i} className="card animate-fadeUp" style={{animationDelay:`${0.05*i}s`}}>
            <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center text-xl mb-2`}>{s.e}</div>
            <p className={`text-2xl font-bold ${s.c}`} style={{fontFamily:'Sora,sans-serif'}}>{s.v}</p>
            <p className="text-xs text-slate-500 font-medium mt-0.5">{s.l}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 mb-5 animate-fadeUp animate-delay-2">
        <select className="select w-auto text-sm bg-white" value={typeFilter} onChange={e=>setTypeFilter(e.target.value)}>
          <option value="all">All Types</option>
          {Object.keys(T_ICONS).map(t=><option key={t} value={t}>{T_ICONS[t]} {t.replace('_',' ')}</option>)}
        </select>
        <select className="select w-auto text-sm bg-white" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          {['available','deployed','maintenance','exhausted'].map(s=><option key={s} value={s}>{s}</option>)}
        </select>
        <span className="text-slate-400 text-sm self-center">{filtered.length} resources</span>
      </div>
      {loading?<div className="flex justify-center py-20"><div className="spinner" style={{width:32,height:32}}></div></div>:(
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((r,i)=>(
            <div key={r._id} className="card hover:shadow-card-md transition-all animate-fadeUp" style={{animationDelay:`${0.04*i}s`}}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5"><span className="text-2xl">{T_ICONS[r.type]||'📦'}</span><div><p className="font-bold text-slate-900 text-sm" style={{fontFamily:'Sora,sans-serif'}}>{r.name}</p><p className="text-xs text-slate-400 capitalize">{r.type.replace('_',' ')}</p></div></div>
                <span className={`badge text-xs border ${S_CLS[r.status]||'bg-slate-100 text-slate-500 border-slate-200'}`}>{r.status}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="bg-slate-50 rounded-xl px-4 py-2 text-center"><p className="font-bold text-slate-900" style={{fontFamily:'Sora,sans-serif'}}>{r.quantity}</p><p className="text-xs text-slate-400">{r.unit}</p></div>
                <div className="text-right text-xs text-slate-400"><p className="font-medium">{r.managedBy?.agencyName||r.managedBy?.name}</p>{r.location?.city&&<p>{r.location.city}</p>}</div>
              </div>
              {r.notes&&<p className="text-xs text-slate-400 mt-2 line-clamp-1">{r.notes}</p>}
            </div>
          ))}
          {filtered.length===0&&<div className="col-span-3 card text-center py-10 text-slate-400">No resources found</div>}
        </div>
      )}
    </main></div>
  );
}
