'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { LayoutDashboard, FileText, Package, Brain, Plus, X, Trash2, Edit2, Save } from 'lucide-react';
const NAV=[{href:'/agency/dashboard',label:'Dashboard',icon:LayoutDashboard},{href:'/agency/reports',label:'Reports',icon:FileText},{href:'/agency/resources',label:'Resources',icon:Package},{href:'/agency/ai',label:'AI Tools',icon:Brain}];
const TYPES=['vehicle','medical','food','shelter','rescue_team','equipment','manpower','other'];
const STATUSES=['available','deployed','maintenance','exhausted'];
const T_ICONS={vehicle:'🚗',medical:'🏥',food:'🍱',shelter:'🏠',rescue_team:'🦺',equipment:'⚙️',manpower:'👥',other:'📦'};
const S_CLS={available:'bg-emerald-50 text-emerald-700 border-emerald-200',deployed:'bg-blue-50 text-blue-700 border-blue-200',maintenance:'bg-amber-50 text-amber-700 border-amber-200',exhausted:'bg-red-50 text-red-700 border-red-200'};
const EMPTY={name:'',type:'vehicle',quantity:1,unit:'units',status:'available',notes:''};
export default function AgencyResources(){
  const [resources,setResources]=useState([]);
  const [loading,setLoading]=useState(true);
  const [showForm,setShowForm]=useState(false);
  const [form,setForm]=useState(EMPTY);
  const [editId,setEditId]=useState(null);
  const [saving,setSaving]=useState(false);
  const upd=(k,v)=>setForm(f=>({...f,[k]:v}));
  useEffect(()=>{api.get('/resources').then(r=>setResources(r.data.resources||[])).catch(()=>toast.error('Failed')).finally(()=>setLoading(false));}, []);
  const handleSubmit=async(e)=>{e.preventDefault();setSaving(true);try{if(editId){const{data}=await api.put(`/resources/${editId}`,form);setResources(p=>p.map(r=>r._id===editId?data.resource:r));toast.success('Updated');}else{const{data}=await api.post('/resources',form);setResources(p=>[data.resource,...p]);toast.success('Added!');}setForm(EMPTY);setShowForm(false);setEditId(null);}catch{toast.error('Failed');}finally{setSaving(false);}};
  const handleEdit=r=>{setForm({name:r.name,type:r.type,quantity:r.quantity,unit:r.unit,status:r.status,notes:r.notes||''});setEditId(r._id);setShowForm(true);};
  const handleDelete=async id=>{if(!confirm('Delete?'))return;try{await api.delete(`/resources/${id}`);setResources(p=>p.filter(r=>r._id!==id));toast.success('Deleted');}catch{toast.error('Failed');}};
  const updateStatus=async(id,status)=>{try{const{data}=await api.put(`/resources/${id}`,{status});setResources(p=>p.map(r=>r._id===id?data.resource:r));}catch{toast.error('Failed');}};
  return(
    <div className="min-h-screen bg-slate-50"><Navbar links={NAV}/>
    <main className="max-w-4xl mx-auto px-5 py-7">
      <div className="flex items-center justify-between mb-6 animate-fadeUp">
        <div><h1 className="page-title">Resource Management</h1><p className="page-subtitle">{resources.length} resources tracked</p></div>
        <button onClick={()=>{setShowForm(!showForm);setEditId(null);setForm(EMPTY);}} className="btn-primary">{showForm?<><X size={16}/>Cancel</>:<><Plus size={16}/>Add Resource</>}</button>
      </div>
      {showForm&&(<div className="card mb-5 border-2 border-rose-200 animate-fadeUp">
        <h3 className="font-bold text-slate-900 mb-4" style={{fontFamily:'Sora,sans-serif'}}>{editId?'Edit Resource':'New Resource'}</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
          <div className="col-span-2"><label className="label">Name *</label><input className="input" placeholder="e.g. Rescue Boat" value={form.name} onChange={e=>upd('name',e.target.value)} required/></div>
          <div><label className="label">Type</label><select className="select" value={form.type} onChange={e=>upd('type',e.target.value)}>{TYPES.map(t=><option key={t} value={t}>{T_ICONS[t]} {t.replace('_',' ')}</option>)}</select></div>
          <div><label className="label">Status</label><select className="select" value={form.status} onChange={e=>upd('status',e.target.value)}>{STATUSES.map(s=><option key={s} value={s}>{s}</option>)}</select></div>
          <div><label className="label">Quantity *</label><input type="number" className="input" min="0" value={form.quantity} onChange={e=>upd('quantity',parseInt(e.target.value)||0)} required/></div>
          <div><label className="label">Unit</label><input className="input" placeholder="units, kg, liters..." value={form.unit} onChange={e=>upd('unit',e.target.value)}/></div>
          <div className="col-span-2"><label className="label">Notes</label><input className="input" placeholder="Additional notes..." value={form.notes} onChange={e=>upd('notes',e.target.value)}/></div>
          <div className="col-span-2 flex gap-3">
            <button type="submit" disabled={saving} className="btn-primary">{saving?<span className="spinner" style={{borderTopColor:'white'}}></span>:<Save size={15}/>}{saving?'Saving...':editId?'Update':'Add Resource'}</button>
            <button type="button" onClick={()=>{setShowForm(false);setEditId(null);setForm(EMPTY);}} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>)}
      {loading?<div className="flex justify-center py-20"><div className="spinner" style={{width:32,height:32}}></div></div>:
      resources.length===0?(<div className="card text-center py-14"><p className="text-4xl mb-3">📦</p><p className="text-slate-500">No resources yet</p></div>):
      (<div className="grid grid-cols-1 md:grid-cols-2 gap-4">{resources.map((r,i)=>(
        <div key={r._id} className="card hover:shadow-card-md transition-all animate-fadeUp" style={{animationDelay:`${0.05*i}s`}}>
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3"><span className="text-2xl">{T_ICONS[r.type]||'📦'}</span><div><p className="font-bold text-slate-900 text-sm" style={{fontFamily:'Sora,sans-serif'}}>{r.name}</p><p className="text-xs text-slate-400 capitalize">{r.type.replace('_',' ')}</p></div></div>
            <div className="flex gap-1">
              <button onClick={()=>handleEdit(r)} className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"><Edit2 size={14}/></button>
              <button onClick={()=>handleDelete(r._id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={14}/></button>
            </div>
          </div>
          <div className="flex items-center justify-between mb-3">
            <div className="bg-slate-50 rounded-xl px-4 py-2 text-center"><p className="text-xl font-bold text-slate-900" style={{fontFamily:'Sora,sans-serif'}}>{r.quantity}</p><p className="text-xs text-slate-400">{r.unit}</p></div>
            {r.notes&&<p className="text-xs text-slate-400 flex-1 ml-3 line-clamp-2">{r.notes}</p>}
          </div>
          <select value={r.status} onChange={e=>updateStatus(r._id,e.target.value)} className={`w-full text-xs rounded-xl px-3 py-2 border font-semibold cursor-pointer ${S_CLS[r.status]||'bg-slate-50 text-slate-600 border-slate-200'}`}>
            {STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      ))}</div>)}
    </main></div>
  );
}
