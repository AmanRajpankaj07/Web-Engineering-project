'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { LayoutDashboard, FileText, Package, Bell, Users, Brain, Plus, X, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
const NAV=[{href:'/dm/dashboard',label:'Dashboard',icon:LayoutDashboard},{href:'/dm/reports',label:'Reports',icon:FileText},{href:'/dm/alerts',label:'Alerts',icon:Bell},{href:'/dm/users',label:'Users',icon:Users},{href:'/dm/resources',label:'Resources',icon:Package},{href:'/dm/ai',label:'AI Center',icon:Brain}];
const TYPES=['warning','emergency','info','evacuation','all_clear'];
const EMOJIS={emergency:'🚨',warning:'⚠️',info:'ℹ️',evacuation:'🏃',all_clear:'✅'};
const A_CLS={emergency:'bg-red-50 border-red-200',warning:'bg-amber-50 border-amber-200',info:'bg-blue-50 border-blue-200',evacuation:'bg-orange-50 border-orange-200',all_clear:'bg-emerald-50 border-emerald-200'};
const EMPTY={title:'',message:'',type:'warning',severity:'medium',targetArea:{city:'',state:''}};
export default function DMAlertsPage(){
  const [alerts,setAlerts]=useState([]);
  const [loading,setLoading]=useState(true);
  const [showForm,setShowForm]=useState(false);
  const [form,setForm]=useState(EMPTY);
  const [saving,setSaving]=useState(false);
  const upd=(k,v)=>setForm(f=>({...f,[k]:v}));
  useEffect(()=>{api.get('/alerts').then(r=>setAlerts(r.data.alerts||[])).catch(()=>toast.error('Failed')).finally(()=>setLoading(false));}, []);
  const handleSubmit=async(e)=>{e.preventDefault();setSaving(true);try{const{data}=await api.post('/alerts',form);setAlerts(p=>[data.alert,...p]);toast.success('Alert broadcast! 📢');setForm(EMPTY);setShowForm(false);}catch{toast.error('Failed');}finally{setSaving(false);}};
  const deleteAlert=async(id)=>{if(!confirm('Delete?'))return;try{await api.delete(`/alerts/${id}`);setAlerts(p=>p.filter(a=>a._id!==id));toast.success('Deleted');}catch{toast.error('Failed');}};
  const toggleActive=async(id,current)=>{try{await api.put(`/alerts/${id}`,{isActive:!current});setAlerts(p=>p.map(a=>a._id===id?{...a,isActive:!current}:a));}catch{toast.error('Failed');}};
  return(
    <div className="min-h-screen bg-slate-50"><Navbar links={NAV}/>
    <main className="max-w-4xl mx-auto px-5 py-7">
      <div className="flex items-center justify-between mb-6 animate-fadeUp">
        <div><h1 className="page-title">Emergency Alerts</h1><p className="page-subtitle">Broadcast to all citizens and agencies</p></div>
        <button onClick={()=>setShowForm(!showForm)} className="btn-primary">{showForm?<><X size={16}/>Cancel</>:<><Plus size={16}/>New Alert</>}</button>
      </div>
      {showForm&&(
        <div className="card mb-6 border-2 border-rose-200 animate-fadeUp">
          <h3 className="font-bold text-slate-900 mb-4" style={{fontFamily:'Sora,sans-serif'}}>Broadcast New Alert</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2"><label className="label">Title *</label><input className="input" placeholder="e.g. Flash Flood Warning — Mumbai" value={form.title} onChange={e=>upd('title',e.target.value)} required/></div>
              <div><label className="label">Type *</label><select className="select" value={form.type} onChange={e=>upd('type',e.target.value)}>{TYPES.map(t=><option key={t} value={t}>{EMOJIS[t]} {t.replace('_',' ')}</option>)}</select></div>
              <div><label className="label">Severity</label><select className="select" value={form.severity} onChange={e=>upd('severity',e.target.value)}>{['low','medium','high','critical'].map(s=><option key={s} value={s}>{s}</option>)}</select></div>
              <div className="col-span-2"><label className="label">Message *</label><textarea className="input min-h-[100px] resize-y" placeholder="Detailed alert message..." value={form.message} onChange={e=>upd('message',e.target.value)} required/></div>
              <div><label className="label">Target City</label><input className="input" placeholder="Leave blank for all" value={form.targetArea.city} onChange={e=>upd('targetArea',{...form.targetArea,city:e.target.value})}/></div>
              <div><label className="label">Target State</label><input className="input" placeholder="Leave blank for all" value={form.targetArea.state} onChange={e=>upd('targetArea',{...form.targetArea,state:e.target.value})}/></div>
            </div>
            <button type="submit" disabled={saving} className="btn-primary">{saving?<span className="spinner" style={{borderTopColor:'white'}}></span>:<Bell size={16}/>}{saving?'Broadcasting...':'Broadcast Alert'}</button>
          </form>
        </div>
      )}
      {loading?<div className="flex justify-center py-20"><div className="spinner" style={{width:32,height:32}}></div></div>:
      alerts.length===0?<div className="card text-center py-14"><p className="text-4xl mb-3">🔕</p><p className="text-slate-400">No alerts created yet</p></div>:(
        <div className="space-y-3">
          {alerts.map((a,i)=>{
            const cls=A_CLS[a.type]||A_CLS.info;
            return(
              <div key={a._id} className={`p-5 rounded-2xl border ${cls} ${!a.isActive?'opacity-50':''} animate-fadeUp`} style={{animationDelay:`${0.05*i}s`}}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span className="text-3xl shrink-0">{EMOJIS[a.type]||'📢'}</span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-bold text-slate-900" style={{fontFamily:'Sora,sans-serif'}}>{a.title}</h3>
                        {!a.isActive&&<span className="badge bg-slate-200 text-slate-500">Inactive</span>}
                        <span className="badge bg-white/60 text-slate-600 border border-slate-200 capitalize">{a.type.replace('_',' ')}</span>
                        <span className="badge bg-white/60 text-slate-600 border border-slate-200 capitalize">{a.severity}</span>
                      </div>
                      <p className="text-sm text-slate-700 mb-2">{a.message}</p>
                      <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                        <span>{formatDistanceToNow(new Date(a.createdAt),{addSuffix:true})}</span>
                        {a.targetArea?.city&&<span>📍 {a.targetArea.city}{a.targetArea.state?`, ${a.targetArea.state}`:''}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={()=>toggleActive(a._id,a.isActive)} className={`btn btn-sm rounded-xl text-xs px-3 py-1.5 font-semibold border ${a.isActive?'bg-white text-slate-600 border-slate-300 hover:bg-slate-50':'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'}`}>{a.isActive?'Deactivate':'Activate'}</button>
                    <button onClick={()=>deleteAlert(a._id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-white/60 rounded-lg transition-colors"><Trash2 size={15}/></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main></div>
  );
}
